import { Children, createContext, useState, useEffect } from "react";


export const AuthContext= createContext()


export const AuthContextProvider=({children})=>{

    const [user, setUser]= useState(null)
    const [token, setToken]= useState(null)

    useEffect(() => {
        const savedToken = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");
        
        if (savedToken && savedUser) {
            try {
                setToken(savedToken);
                setUser(JSON.parse(savedUser));
            } catch (error) {
                console.error("Error parsing saved patient data:", error);
                localStorage.removeItem("token");
                localStorage.removeItem("user");
            }
        }
    }, []);

    const login=(data)=>{
        setUser(data.user)
        setToken(data.token)
        localStorage.setItem("token", data.token);   
        localStorage.setItem("user", JSON.stringify(data.user));

    }


    const logout=()=>{
        setUser(null)
        setToken(null)

        localStorage.removeItem("token")
        localStorage.removeItem("user")
        //console.log("Logout successful");

    }

    return (
        <AuthContext.Provider value={{ user, token, login, logout }}>
          {children}  
        </AuthContext.Provider>
      );


}

