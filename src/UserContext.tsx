import { createContext, useContext, useEffect, useState} from "react";
import type { ReactNode } from "react";
import { supabase } from "./SupabaseClient";

type UserType = {
    id: string,
    email: string
}


const UserContext = createContext<{user: UserType | null, loading: boolean}>({user: null, loading: true})

export function UserProvider({children}: {children: ReactNode}) {
    const [user, setUser] = useState<UserType | null>(null);
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const getUser = async () => {
            const { data : { session } } = await supabase.auth.getSession();
            console.log("session:",session?.user.id)
            if(session?.user) {
                setUser({
                    id: session.user.id,
                    email: session.user.email ?? "",
                })
            }
            setLoading(false)
        }

        getUser();
    }, [])

    return <UserContext.Provider value={{user, loading}}>{children}</UserContext.Provider>
}

export function useUser(){
    return useContext(UserContext)
}