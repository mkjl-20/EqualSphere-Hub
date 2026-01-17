import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    // Handle array query keys by joining them properly
    let url: string;
    if (Array.isArray(queryKey)) {
      // Filter out numbers used for cache busting (like conversationKey)
      const validParts = queryKey.filter(k => {
        const str = k?.toString();
        return str && !/^\d+$/.test(str); // Keep everything except pure numbers
      });
      
      if (validParts.length > 0 && validParts[0]?.toString().startsWith("/")) {
        // First element is the base path, rest are path params
        const basePath = validParts[0].toString();
        const params = validParts.slice(1).join("/");
        url = basePath + (params ? "/" + params : "");
      } else {
        url = validParts.join("/");
      }
    } else {
      url = String(queryKey);
    }
    
    const res = await fetch(url, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
