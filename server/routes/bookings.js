import { Router } from "express";
import Booking, { serializeBooking } from "../models/Booking.js";
import { assertObjectId, HttpError, pick } from "../utils/http.js";

const router = Router();

const PAGE_SIZE_DEFAULT = 10;

// Fields the bookings table is allowed to filter / sort on
const FILTERABLE = {
  status: String,
  totalPrice: Number,
  numNights: Number,
  numGuests: Number,
  isPaid: (v) => v === true || v === "true",
};
const SORTABLE = [
  "startDate",
  "endDate",
  "totalPrice",
  "created_at",
  "numNights",
];
const OPERATORS = {
  eq: "$eq",
  neq: "$ne",
  gt: "$gt",
  gte: "$gte",
  lt: "$lt",
  lte: "$lte",
};

const UPDATABLE = [
  "status",
  "isPaid",
  "hasBreakfast",
  "extrasPrice",
  "totalPrice",
  "observations",
  "numGuests",
];

function startOfTodayUTC() {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}
function endOfTodayUTC() {
  const d = new Date();
  d.setUTCHours(23, 59, 59, 999);
  return d;
}
function parseDate(value, name = "date") {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime()))
    throw new HttpError(400, `Invalid ${name}`);
  return date;
}

const LIST_FIELDS =
  "created_at startDate endDate numNights numGuests status totalPrice cabinId guestId";

// "Upcoming first": stays starting today (UTC) or later, soonest first, then
// past stays, most recent first. Sorting by distance from today needs an
// aggregation, so it returns the ordered ids of the requested page only.
async function upcomingFirstIds(query, skip, limit) {
  const today = startOfTodayUTC();
  const pipeline = [
    { $match: query },
    {
      $addFields: {
        _isPast: { $cond: [{ $lt: ["$startDate", today] }, 1, 0] },
        _distance: { $abs: { $subtract: ["$startDate", today] } },
      },
    },
    { $sort: { _isPast: 1, _distance: 1, _id: 1 } },
  ];
  if (limit) pipeline.push({ $skip: skip }, { $limit: limit });
  pipeline.push({ $project: { _id: 1 } });
  return (await Booking.aggregate(pipeline)).map((doc) => doc._id);
}

// GET /api/bookings?filterField=status&filterValue=checked-in&filterMethod=eq
//                  &sortBy=startDate-desc&page=1&pageSize=10
// sortBy: <field>-<asc|desc> for a field in SORTABLE, or "upcoming"
router.get("/", async (req, res) => {
  const {
    filterField,
    filterValue,
    filterMethod = "eq",
    sortBy,
    page,
  } = req.query;
  const query = {};

  if (filterField) {
    const cast = FILTERABLE[filterField];
    const op = OPERATORS[filterMethod];
    if (!cast || !op) throw new HttpError(400, "Invalid filter");
    query[filterField] = { [op]: cast(filterValue) };
  }

  let skip = 0;
  let limit = 0;
  if (page) {
    const pageSize = Number(req.query.pageSize) || PAGE_SIZE_DEFAULT;
    const pageNum = Math.max(1, Number(page) || 1);
    skip = (pageNum - 1) * pageSize;
    limit = pageSize;
  }

  const findList = (filter) =>
    Booking.find(filter)
      .select(LIST_FIELDS)
      .populate("cabinId", "name")
      .populate("guestId", "fullName email");

  if (sortBy === "upcoming") {
    const [ids, count] = await Promise.all([
      upcomingFirstIds(query, skip, limit),
      Booking.countDocuments(query),
    ]);
    const docs = await findList({ _id: { $in: ids } }).lean();
    const byId = new Map(docs.map((doc) => [String(doc._id), doc]));
    const bookings = ids.map((id) => byId.get(String(id))).filter(Boolean);
    return res.json({ data: bookings.map(serializeBooking), count });
  }

  let sort = { startDate: -1 };
  if (sortBy) {
    const [field, direction] = String(sortBy).split("-");
    if (!SORTABLE.includes(field))
      throw new HttpError(400, "Invalid sort field");
    sort = { [field]: direction === "asc" ? 1 : -1 };
  }
  sort._id = 1; // stable ordering for pagination

  let cursor = findList(query).sort(sort);
  if (limit) cursor = cursor.skip(skip).limit(limit);

  const [bookings, count] = await Promise.all([
    cursor.lean(),
    Booking.countDocuments(query),
  ]);

  res.json({ data: bookings.map(serializeBooking), count });
});

// GET /api/bookings/after?date=ISO
// All bookings CREATED between `date` and the end of today (sales stats)
router.get("/after", async (req, res) => {
  const bookings = await Booking.find({
    created_at: { $gte: parseDate(req.query.date), $lte: endOfTodayUTC() },
  })
    .select("created_at totalPrice extrasPrice")
    .lean();

  res.json(bookings.map(serializeBooking));
});

// GET /api/bookings/stays-after?date=ISO
// All STAYS that started between `date` and today
router.get("/stays-after", async (req, res) => {
  const bookings = await Booking.find({
    startDate: { $gte: parseDate(req.query.date), $lte: startOfTodayUTC() },
  })
    .populate("guestId", "fullName")
    .lean();

  res.json(bookings.map(serializeBooking));
});

// GET /api/bookings/today-activity
// Guests arriving today (unconfirmed) or leaving today (checked-in)
router.get("/today-activity", async (_req, res) => {
  const today = { $gte: startOfTodayUTC(), $lte: endOfTodayUTC() };
  const bookings = await Booking.find({
    $or: [
      { status: "unconfirmed", startDate: today },
      { status: "checked-in", endDate: today },
    ],
  })
    .sort({ created_at: 1 })
    .populate("guestId", "fullName nationality countryFlag")
    .lean();

  res.json(bookings.map(serializeBooking));
});

// GET /api/bookings/:id
router.get("/:id", async (req, res) => {
  assertObjectId(req.params.id, "Booking");
  const booking = await Booking.findById(req.params.id)
    .populate("cabinId")
    .populate("guestId")
    .lean();
  if (!booking) throw new HttpError(404, "Booking not found");

  res.json(serializeBooking(booking));
});

// PATCH /api/bookings/:id
router.patch("/:id", async (req, res) => {
  assertObjectId(req.params.id, "Booking");
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    pick(req.body, UPDATABLE),
    { returnDocument: "after", runValidators: true },
  ).lean();
  if (!booking) throw new HttpError(404, "Booking not found");

  res.json(serializeBooking(booking));
});

// DELETE /api/bookings/:id
router.delete("/:id", async (req, res) => {
  assertObjectId(req.params.id, "Booking");
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) throw new HttpError(404, "Booking not found");
  res.status(204).end();
});

export default router;
