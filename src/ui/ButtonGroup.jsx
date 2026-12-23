import styled from 'styled-components';
import { media } from "../styles/media";

const ButtonGroup = styled.div`
  display: flex;
  gap: 1.2rem;
  justify-content: flex-end;

  ${media.phone} {
    flex-wrap: wrap;
  }
`;

export default ButtonGroup;
