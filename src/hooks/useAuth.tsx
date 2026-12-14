import { useContext, createContext, useState, useEffect } from 'react';
import { axiosInstance } from "@/lib/axios";
import { isAxiosError } from "axios";
import {useNavigate} from "react-router-dom";

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  cedula: string;
  email: string;
  profilePicture: string;
}

type AuthContextType = {
  user: User | null;
  roles: string[] | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
  updateLocalUser: (updatedUser: User) => void;
}

type AuthenticationRequest ={
  email: string;
  password: string;
}

type LoginResult = {
  success: boolean;
  message?: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Turns an API error from /account/authenticate into a message for the user.
const getLoginErrorMessage = (err: unknown): string => {
  if (!isAxiosError<{ detail?: string }>(err) || !err.response) {
    return "Can't reach the server. Check your connection and try again.";
  }
  switch (err.response.status) {
    case 400:
      return "Incorrect email or password.";
    case 403:
      // Inactive account: unconfirmed customer email, or an agent waiting for admin approval.
      return err.response.data?.detail ?? "Your account isn't active yet. Confirm your email or wait for an administrator to activate it.";
    default:
      return "Something went wrong while logging in. Please try again.";
  }
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<string[] | null>(null);
  const [token, setToken] = useState(localStorage.getItem("site") || null);
  const [isLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete axiosInstance.defaults.headers.common.Authorization;
      setUser(null);
      setRoles(null);
    }
  }, [token]);

  useEffect(() => {
    const fetchUserData = async () => {
      if (token && !user) {
        try {
          const response = await axiosInstance.get("/account/current-user");
          const userData: User = {
            id: response.data.id,
            firstName: response.data.firstName,
            lastName: response.data.lastName,
            email: response.data.email,
            profilePicture: response.data.profilePicture,
            phoneNumber: response.data.phoneNumber,
            cedula: response.data.cedula
          };
          setUser(userData);
          setRoles(response.data.roles);
        } catch (error) {
          setToken(null);
          localStorage.removeItem("site");
        }
      }
    };

    fetchUserData();
  }, [token]);

  const login = async (email: string, password: string): Promise<LoginResult> => {
      try {
        const credentials: AuthenticationRequest = { email, password };
        const response = await axiosInstance.post("/account/authenticate", credentials);
        const userData: User = {
          id: response.data.id,
          firstName: response.data.firstName,
          lastName: response.data.lastName,
          phoneNumber: response.data.phoneNumber,
          cedula: response.data.cedula,
          email: response.data.email,
          profilePicture: response.data.profilePicture
        };
        setUser(userData);
        // Use the roles from the response: the `roles` state isn't updated until the next render.
        const userRoles: string[] = response.data.roles ?? [];
        setRoles(userRoles);
        setToken(response.data.jwToken);
        localStorage.setItem("site", response.data.jwToken);
        navigate(userRoles.includes("Agent") ? "/listings" : "/");
        return { success: true };
      } catch (err) {
        return { success: false, message: getLoginErrorMessage(err) };
      }
    };

    const logout = () => {
      setUser(null);
      setRoles(null);
      setToken(null);
      localStorage.removeItem("site");
      navigate("/login");
    };

    const updateLocalUser = (updatedUser: User) => {
      if (!user) return;
      updatedUser.id = user.id;
      setUser(updatedUser);
      console.log("Local user updated:", updatedUser);
    }

  return <AuthContext.Provider value={{ user, roles, token, isLoading, login, logout, updateLocalUser } as AuthContextType}>{children}</AuthContext.Provider>
  };

export const useAuth = () => {
  return useContext(AuthContext);
}
