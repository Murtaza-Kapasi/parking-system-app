import { Outlet } from "react-router-dom";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarProvider } from "./components/ui/sidebar";
import Logout from "./Logout";
import NavigationItem from "./NavigationItem";
import { useUser } from "./UserContext";

export default function SidebarData() {
    const { user } = useUser();
    const role = user?.role
	// console.log(user);

    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarHeader>
                    <div className="flex">
                        <div className="profile_img"></div>
                        <div className="profile_info">
                            <div className="name">{user?.name}</div>
                            <div className="email">{user?.email}</div>
                        </div>
                    </div>
                </SidebarHeader>
                <SidebarContent className="p-2">
                    <nav>
                        <ul>
                            {role === "admin" &&
                                <>
                                    <li>
                                        <NavigationItem to="/manage-lots" label="Manage Parking Lots" />
                                    </li>
                                    <li>
                                        <NavigationItem to="/manage-bookings" label="Manage Bookings" />
                                    </li>
                                </>
                            }
                            <li>
                                <NavigationItem to="/" label="Dashboard" />
                            </li>
                            <li>
                                <NavigationItem to="bookings" label="My Bookings" />
                            </li>
                        </ul>
                    </nav>
                </SidebarContent>
                <SidebarFooter>
                    <Logout />
                </SidebarFooter>
            </Sidebar>
            <main className="grow">
                <Outlet  />
            </main>
        </SidebarProvider>
    )
}