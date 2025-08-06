import { NavLink } from "react-router-dom";
import { cn } from "./lib/utils";

export default function NavigationItem({ to, label }:{ to:string, label:string }) {
    return (
        <NavLink 
        to={to}
        className={({isActive}) => 
            cn(
                "py-2 block hover:bg-secondary px-4",
                isActive && "bg-muted font-medium"
            )
        }>
            {label}
        </NavLink>
    )
}