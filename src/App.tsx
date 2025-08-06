import { Outlet } from "react-router-dom";
import Logout from "./Logout";
import { SidebarProvider, Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from "./components/ui/sidebar";
import { UserProvider } from "./UserContext";
import NavigationItem from "./NavigationItem";

export default function App() {
	// const navigate = useNavigate();

  	// useEffect(() => {
    //     const checkSession = async () => {
    //         const { data : { session } } = await supabase.auth.getSession();
	// 		console.log("session:",session?.user.id)
    //         if(!session?.user) {
    //             navigate('/signin')
    //         }
    //     }

    //     checkSession();
    // })

  	return (
		<UserProvider>
		<div>
			<SidebarProvider>
				<Sidebar>
					<SidebarHeader>
						Murtaza
					</SidebarHeader>
					<SidebarContent className="p-2">
						<nav>
							<ul>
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
			</div>
		</UserProvider>
  );
}
