import { ZuploContext, ZuploRequest, environment } from "@zuplo/runtime";

type MyPolicyOptionsType = {
  myOption?: any;
};

export default async function policy(
  request: ZuploRequest,
  context: ZuploContext,
  options: MyPolicyOptionsType,
  policyName: string
) {
  // Get the token from environment variables
  const token = environment.API_GW_TOKEN;
  
  if (token) {
    request.headers.set("Authorization", `Bearer ${token}`);
  }

  return request;
}