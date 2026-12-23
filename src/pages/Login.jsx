import styled from "styled-components";
import LoginForm from "../features/authentication/LoginForm";
import Logo from "../ui/Logo";
import Heading from "../ui/Heading";
import { Link } from "react-router-dom";

const Note = styled.p`
  text-align: center;
  font-size: 1.4rem;
  color: var(--color-grey-500);

  & a {
    color: var(--color-brand-600);
    font-weight: 600;
  }
`;

/** @deprecated Classic (v1) login at /v1/login. The default is src/v2/LoginV2. */

const LoginLayout = styled.main`
  min-height: 100vh;
  display: grid;
  grid-template-columns: 48rem;
  align-content: center;
  justify-content: center;
  gap: 3.2rem;
  background-color: var(--color-grey-50);
`;

function Login() {
  return (
    <LoginLayout>
      <Logo />
      <Heading as="h4">Log in to your account</Heading>
      <LoginForm />
      <Note>
        This classic interface is deprecated.{" "}
        <Link to="/login">Use the new login</Link>
      </Note>
    </LoginLayout>
  );
}

export default Login;
