import { UserProvider } from "./UserContext";
import SidebarData from "./SidebarData";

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
				<SidebarData />
			</div>
		</UserProvider>
  );
}
