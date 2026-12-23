import styled, { css } from "styled-components";
import { media } from "../styles/media";

const Row = styled.div.attrs((props) => ({
  type: props.type || "vertical",
}))`
  display: flex;

  ${(props) =>
    props.type === "horizontal" &&
    css`
      justify-content: space-between;
      align-items: center;

      ${media.tablet} {
        flex-wrap: wrap;
        gap: 1.6rem;
      }
    `}

  ${(props) =>
    props.type === "vertical" &&
    css`
      flex-direction: column;
      gap: 1.6rem;
    `}
`;

export default Row;
