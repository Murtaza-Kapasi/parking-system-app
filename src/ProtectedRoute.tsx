import { Navigate } from "react-router-dom";
import { useUser } from "./UserContext";
import React from "react";

export default function ProtectedRoute({children}: {children: React.ReactNode}) {
    const {user, loading} = useUser();

    if (loading) {
        return (
            <p>Authenticating...</p>
        )
    }
    
    if(!user) {
        return <Navigate to="/signin" />
    }

    return (
        <>{children}</>
    )
}