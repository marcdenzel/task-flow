/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usersApi } from "../services/api.js";


const AuthContext = createContext(null);
/**
 * AuthProvider — owns the session state for the whole app.
 *
 * status:
 *   "loading"       -> we are asking GET /me; render a spinner, not the login page
 *   "authenticated" -> user is set
 *   "anonymous"     -> no valid session
 */
    
export function AuthProvider({children}){
    const[user, setUser] = useState(null);
    const [status, setStatus] = useState("loading");

    /**
   * Asking the server who we are. This is the ONLY reliable check when the token
   * lives in an httpOnly cookie (JS cannot read it).
   */
    
    const refresh = useCallback(async () => {
        try {
            const { data } = await usersApi.me();

            if (data?.user) {
                setUser(data.user);
                setStatus("authenticated");
                return data.user;
            }

            // Anonymous session — no 401 noise in the console.
            setUser(null);
            setStatus("anonymous");
            return null;
        } catch {
            // 401 expected if theres no session
            setUser(null),
            setStatus("anonymous");

            return null;
        }
    }, []);

// Bootstrap once on mount. StrictMode runs this twice in dev; /me is safe to repeat.

useEffect(() => {
    const bootstrap = async () => {
        await refresh();
    };
    void bootstrap();
}, [refresh]);


useEffect(() =>  {
    const onUnauthorized = () => {
        setUser(null),
        setStatus("anonymous")
    }
    window.addEventListener("tf:unauthorized", onUnauthorized);
    
        return () => window.removeEventListener("tf:unauthorized" , onUnauthorized)
}, []);

const login = useCallback(async (credentials) => {
    const { data } = await usersApi.login(credentials);

    setUser(data.user);
    setStatus("authenticated");

    return data.user;
}, []);

const register = useCallback(async (payload) => {
    const { data } = await usersApi.register(payload);

    setUser(data.user);
    setStatus("authenticated");

    return data.user;
}, []);

const logout = useCallback(async () => {

    try {
        // clears the http only cookiee
        await usersApi.logout();

    } catch {
        // will ignorte the network 401 error
    } finally {
        setUser(null);
        setStatus("anonymous")
    }
}, []);

const value = useMemo(() => ({
    user,
    status,
    authenticated: status === "authenticated",
    // ui helper only 
    hasRole: (...roles) => Boolean(user && roles.includes(user.role)),
    login, 
    register,
    logout,
    refresh,

}),
    [user ,status, login, register, logout, refresh]
);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}


// hooking with guard

export function useAuth(){
    const ctx  = useContext(AuthContext);
    
        if(!ctx){
            throw new Error("useAuth must be use in AuthProvider");
        }
    return ctx;
}