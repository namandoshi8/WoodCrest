import styled from "styled-components";
import Logout from "../features/authentication/Logout";
import ButtonIcon from "./ButtonIcon";
import { HiOutlineSparkles, HiOutlineUser } from "react-icons/hi2";
import { useLocation, useNavigate } from "react-router-dom";
import DarkModeToggle from "./DarkModeToggle";
import { CLASSIC_BASE, useBasePath } from "../v2/useBasePath";

const StyledHeaderMenu = styled.ul`
  display: flex;
  gap: 0.4rem;
`;

function HeaderMenu() {
  const navigate = useNavigate();
  const base = useBasePath();
  const { pathname } = useLocation();

  return (
    <StyledHeaderMenu>
      {base === CLASSIC_BASE && (
        <li>
          <ButtonIcon
            title="Switch to the new UI"
            onClick={() => navigate(pathname.slice(base.length) || "/")}
          >
            <HiOutlineSparkles />
          </ButtonIcon>
        </li>
      )}
      <li>
        <ButtonIcon onClick={() => navigate(`${base}/account`)}>
          <HiOutlineUser />
        </ButtonIcon>
      </li>
      <li>
        <DarkModeToggle />
      </li>
      <li>
        <Logout />
      </li>
    </StyledHeaderMenu>
  );
}

export default HeaderMenu;
