"use client";

import {
  createContext,
  useContext,
  ReactNode,
} from "react";
import { useSession, SessionProvider } from "next-auth/react";

interface AuthUser {
  uid: string;
  id: string;
  email: string;
  name: string;
  role: string;
  username: string;
  profilepicture: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function AuthContextProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const loading = status === "loading";

  let user: AuthUser | null = null;
  if (session?.user) {
    const sessionUser = session.user as {
      id?: string;
      email?: string;
      name?: string;
      role?: string;
      username?: string;
      profilepicture?: string;
    };
    user = {
      uid: sessionUser.id ?? "",
      id: sessionUser.id ?? "",
      email: sessionUser.email ?? "",
      name: sessionUser.name ?? "",
      role: sessionUser.role ?? "user",
      username: sessionUser.username ?? "",
      profilepicture: sessionUser.profilepicture ?? "",
    };
  }

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  return (
    <SessionProvider>
      <AuthContextProvider>{children}</AuthContextProvider>
    </SessionProvider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
