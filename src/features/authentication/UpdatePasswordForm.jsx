import { useForm } from "react-hook-form";
import Button from "../../ui/Button";
import Form from "../../ui/Form";
import FormRow from "../../ui/FormRow";
import Input from "../../ui/Input";

import styled from "styled-components";
import { useUpdateUser } from "./useUpdateUser";
import { useUser } from "./useUser";

const LockedNote = styled.p`
  margin-bottom: 1.6rem;
  padding: 1.2rem 1.6rem;
  border-radius: var(--border-radius-sm);
  background-color: var(--color-yellow-100);
  color: var(--color-yellow-700);
  font-size: 1.4rem;
`;

function UpdatePasswordForm() {
  const { register, handleSubmit, formState, getValues, reset } = useForm();
  const { errors } = formState;

  const { updateUser, isUpdating } = useUpdateUser();
  // The API refuses password changes for shared demo accounts; say so up front
  const { user } = useUser();
  const isLocked = Boolean(user?.app_metadata?.passwordLocked);
  const isDisabled = isUpdating || isLocked;

  function onSubmit({ password }) {
    if (isLocked) return;
    updateUser({ password }, { onSuccess: reset });
  }

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      {isLocked && (
        <LockedNote role="status">
          Password changes are turned off for this demo account.
        </LockedNote>
      )}
      <FormRow
        label="New password (min 8 chars)"
        error={errors?.password?.message}
      >
        <Input
          type="password"
          id="password"
          autoComplete="current-password"
          disabled={isDisabled}
          {...register("password", {
            required: "This field is required",
            minLength: {
              value: 8,
              message: "Password needs a minimum of 8 characters",
            },
          })}
        />
      </FormRow>

      <FormRow
        label="Confirm password"
        error={errors?.passwordConfirm?.message}
      >
        <Input
          type="password"
          autoComplete="new-password"
          id="passwordConfirm"
          disabled={isDisabled}
          {...register("passwordConfirm", {
            required: "This field is required",
            validate: (value) =>
              getValues().password === value || "Passwords need to match",
          })}
        />
      </FormRow>
      <FormRow>
        <Button
          onClick={reset}
          type="reset"
          variation="secondary"
          disabled={isLocked}
        >
          Cancel
        </Button>
        <Button disabled={isDisabled}>Update password</Button>
      </FormRow>
    </Form>
  );
}

export default UpdatePasswordForm;
