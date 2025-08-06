import { toast } from "sonner";
import { Button } from "./components/ui/button";
import { supabase } from "./SupabaseClient";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Logout() {
    const [isLoggingOut, setisLoggingOut] = useState(false)
    const navigate = useNavigate();

    const handleLogout = async () => {
        setisLoggingOut(true);
        const { error } = await supabase.auth.signOut();
        setisLoggingOut(false);

        if (error) {
            toast.error(error.message)
        } else {
            toast.success("Logged Out Successfully")
            navigate('/signin')
        }
    }

    return (
        <Button onClick={handleLogout} variant='destructive' disabled={isLoggingOut}>{isLoggingOut ? 'Logging Out' : 'Logout'}</Button>
    )
}