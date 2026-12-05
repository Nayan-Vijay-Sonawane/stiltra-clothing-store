
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface CustomerAddress {
  _id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface CustomerProfile {
  name: string;
  email: string;
  phone?: string;
  addresses: CustomerAddress[];
  createdAt: string;
}

async function accountRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  const response = await fetch(
    `${API_URL}/users/${endpoint}`,
    {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Something went wrong"
    );
  }

  return result;
}

export async function getProfile() {
  return accountRequest("profile");
}

export async function updateProfile(data: {
  name: string;
  phone: string;
}) {
  return accountRequest("profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function changePassword(data: {
  currentPassword: string;
  newPassword: string;
}) {
  return accountRequest("change-password", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function addAddress(data: Omit<CustomerAddress, "_id">) {
  return accountRequest("addresses", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateAddress(
  id: string,
  data: Omit<CustomerAddress, "_id">
) {
  return accountRequest(`addresses/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteAddress(id: string) {
  return accountRequest(`addresses/${id}`, {
    method: "DELETE",
  });
}

export async function setDefaultAddress(id: string) {
  return accountRequest(`addresses/${id}/default`, {
    method: "PATCH",
  });
}
