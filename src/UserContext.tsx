import { createContext, useContext, useEffect, useState} from "react";
import type { ReactNode } from "react";
import { supabase } from "./SupabaseClient";
import { toast } from "sonner";

type UserType = {
    id: string,
    name: string,
    email: string
    role: string,
}


const UserContext = createContext<{user: UserType | null, loading: boolean}>({user: null, loading: true})

export function UserProvider({children}: {children: ReactNode}) {
    const [user, setUser] = useState<UserType | null>(null);
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const getUser = async () => {
            const { data : { session } } = await supabase.auth.getSession();
            
            if(session?.user) {
                const { data: profiles, error } = await supabase
                .from('profiles')
                .select("*")
                .eq("id", session.user.id)
                .single()

                if ( error ) {
                    toast.error("Error Getting User");
                    return 
                } else {
                    setUser({
                        id: session.user.id,
                        name: profiles.name,
                        email: session.user.email ?? "",
                        role: profiles.role
                    })
                }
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