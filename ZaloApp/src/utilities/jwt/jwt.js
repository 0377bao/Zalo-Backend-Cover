import { jwtDecode } from "jwt-decode";

const deEncodeUser = (accessToken) => {
  return jwtDecode(accessToken);
};

export { deEncodeUser };
