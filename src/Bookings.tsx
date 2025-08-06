import { useEffect, useState } from "react"
import Header from "./Header"
import { supabase } from "./SupabaseClient"
import { useUser } from "./UserContext"
import { Table, TableHeader, TableBody, TableHead, TableCell, TableRow } from "./components/ui/table"
import { toast } from "sonner"
import { Button } from "./components/ui/button"

type bookingDataType = {
    id: number
    bookingTime: string,
    parking_lots: {
        name: string
    },
    parking_slots: {
        slot_name: string
    },
    status: string
}

export default function Bookings() {
    const { user } = useUser();
    const [bookingData, setbookingData] = useState<bookingDataType[] | null>(null);
    const [ DeletingId, setDeletingId ] = useState<number | null>(null); 
    const userId = user?.id

    useEffect(() => {
        if (!userId) return;

        const fetchbookings = async () => {
            const { data: bookings, error } = await supabase
            .from("bookings")
            .select(`
                id,
                bookingTime,
                status,
                parking_lots (name),
                parking_slots (slot_name)
            `)
            .order('id', { ascending: true })
            .eq('userId', userId)
            .eq('status', 'active')
            
            if(error) {
                toast.error(error.message)
            } else {
                console.log(bookings)
                setbookingData(bookings)
            }
        }

        fetchbookings();
    }, [userId])

    const handleDelete = async (id:number) => {
        setDeletingId(id);

        const { error: DelError } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', id)
        .select()

        if(DelError) {
            toast.error(DelError.message)
        } else {
            setbookingData(prev => prev?.filter(a => a.id !== id) ?? null)
        }

        setDeletingId(null);
    }
    
    function getGMTPlus5Time() {
  const now = new Date();

  // Convert to GMT+5 by adding 5 hours (5 * 60 * 60 * 1000 ms)
  const gmtPlus5 = new Date(now.getTime() + 5 * 60 * 60 * 1000);

  // Format to ISO string and replace 'Z' with '+05:00'
  return gmtPlus5.toISOString().replace('Z', '+05:00');
}



    return (
        <>
        <Header
        title="My Bookings" />
        <div className="m-[3em]">
            {bookingData ? (
                <>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead></TableHead>
                            <TableHead>Parking Lot</TableHead>
                            <TableHead>Parking Slot</TableHead>
                            <TableHead>Booking Time</TableHead>
                            <TableHead>Action</TableHead>
                            <TableHead>Session</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {bookingData.length ? 
                            bookingData.map((data:bookingDataType, index:number) =>
                                <TableRow key={data.id}>
                                    <TableCell>{index + 1 }</TableCell>
                                    <TableCell>{data?.parking_lots?.name}</TableCell>
                                    <TableCell>{data?.parking_slots?.slot_name}</TableCell>
                                    <TableCell>{data?.bookingTime}</TableCell>
                                    <TableCell>
                                        {data?.status === "active" ?
                                            <Button onClick={() => handleDelete(data.id)}>
                                                {DeletingId === data.id ? "Deleting..." : "Cancel Booking"}
                                            </Button> :
                                            "Booking Completed"
                                        }
                                    </TableCell>
                                    <TableCell>
                                        {getGMTPlus5Time() > data?.bookingTime ? "True" : "False"}
                                    </TableCell>
                                </TableRow>
                            
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5}>
                                    <p className="text-center">Nothing to Show.</p>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                </>
            ) : (
                <p>Fetching Data...</p>
            )}
        </div>
        </>
    )
}