import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { jwtDecode } from "jwt-decode";
export function removeDecodedTokenValues(): void {
  localStorage.removeItem("token");
  localStorage.removeItem("token-uuid");
  localStorage.removeItem("token-expiration");
}
export const getTokenInformation = ():
  | false
  | {
      value: string;
      uuid: string;
      expiration: number;
    } => {
  const token = localStorage.getItem("token");
  const tokenUuid = localStorage.getItem("token-uuid");
  const tokenExpiration = localStorage.getItem("token-expiration");
  if (
    typeof tokenExpiration !== "string" ||
    typeof tokenExpiration !== "string" ||
    typeof tokenUuid !== "string"
  ) {
    removeDecodedTokenValues();
    return false;
  }
  if (Number(tokenExpiration) * 1000 < Date.now()) {
    removeDecodedTokenValues();
    return false;
  }
  if (typeof token === "string") {
    return {
      value: token,
      uuid: tokenUuid,
      expiration: Number(tokenExpiration),
    };
  } else {
    removeDecodedTokenValues();
    return false;
  }
};
export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const rawToken = localStorage.getItem("token");
  console.log({ rawToken });
  if (rawToken === null || rawToken.length === 0) {
    removeDecodedTokenValues();
    router.navigate(["/login"]);
    return false;
  }

  const tokenInformation = ((
    storedUuid,
    storedExpiration,
  ): {
    uuid?: string;
    expiration?: number;
    reason?: string;
  } => {
    if (
      storedUuid !== null &&
      storedUuid.length === 36 &&
      storedExpiration !== null &&
      Number(storedExpiration) * 1000 > Date.now()
    ) {
      return {
        expiration: Number(storedExpiration),
        uuid: storedUuid,
      };
    }
    const { sub, exp } = jwtDecode(rawToken) as { exp: number; sub: string };
    if (exp * 1000 < Date.now()) {
      return { reason: "?token-expired" };
    }
    return { uuid: sub, expiration: exp };
  })(
    localStorage.getItem("token-expiration"),
    localStorage.getItem("token-uuid"),
  );

  if (typeof tokenInformation?.reason === "string") {
    removeDecodedTokenValues();
    router.navigate(["/login" + tokenInformation.reason]);
    return false;
  }

  if (
    typeof tokenInformation?.expiration === "number" &&
    typeof tokenInformation?.uuid === "string"
  ) {
    localStorage.setItem(
      "token-expiration",
      tokenInformation.expiration.toString(),
    );
    localStorage.setItem("token-uuid", tokenInformation.uuid);
    return true;
  } else {
    {
      removeDecodedTokenValues();
      router.navigate(["/login"]);
      return false;
    }
  }
};
