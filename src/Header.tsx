import { SidebarTrigger } from "./components/ui/sidebar"
// import { Separator } from "./components/ui/separator"

export default function Header({ title }: {title: string}) {
    return (
        <>
        <div className="flex items-center gap-3 bg-secondary py-5">
            <SidebarTrigger className="ms-3"/>
            {/* <Separator orientation="vertical" /> */}
            <div className="text-xl font-black leading-none">{title}</div>
        </div>
        </>
    )
}