import { ZuploContext, ZuploRequest } from "@zuplo/runtime";

type MyPolicyOptionsType = {
  myOption?: any;
};

export default async function policy(
  request: ZuploRequest,
  context: ZuploContext,
  options: MyPolicyOptionsType,
  policyName: string
) {
  // Get the authenticated user (API key consumer)
  const user = request.user;
  
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }
  
  // Extract customer_id from API key metadata
  const customerId = user.data?.customerId;
  
  if (!customerId) {
    return new Response("Customer ID not found in API key metadata", { status: 403 });
  }
  
  // Store customer_id in request for use by handlers
  if (!request.user.data) {
    request.user.data = {};
  }
  request.user.data.customerId = customerId;
  
  return request;
}