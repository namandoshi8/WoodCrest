import styled, { css } from "styled-components";
import { media } from "../styles/media";
import { glassCard } from "./glass";

const Form = styled.form.attrs((props) => ({
  type: props.type || "regular",
}))`
  ${(props) =>
    props.type === "regular" &&
    css`
      padding: 2.4rem 4rem;

      ${media.phone} {
        padding: 2rem 1.6rem;
      }

      /* Box */
      background-color: var(--color-grey-0);
      border: 1px solid var(--color-grey-100);
      border-radius: var(--border-radius-md);
      ${glassCard}
    `}

  ${(props) =>
    props.type === "modal" &&
    css`
      width: 80rem;
      max-width: 100%;
    `}
    
  overflow: hidden;
  font-size: 1.4rem;
`;

export default Form;
