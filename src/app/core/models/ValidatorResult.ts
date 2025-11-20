interface SuccessfulValidatorResult {
  success: true;
}
interface FailureValidatorResult {
  success: false;
  errors: string[];
}
export type ValidatorResult =
  | SuccessfulValidatorResult
  | FailureValidatorResult;
