import { useEffect, useState } from "react";
import Header from "./Header";
import { supabase } from "./SupabaseClient";
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./components/ui/table";
import BookingRow from "./BookingRow";

export type bookingDataType = {
    id: number,
    profiles: { name: string, phone: number },
    parking_lots: { id: number, name: string },
    parking_slots: { id: number, lotId: number, slot_name: string },
    bookingTime: string
    BookingTimeEnd: string
    status: string
}

export default function ManageBookings() {
    const [ bookingData, setBookingData ] = useState<bookingDataType[] | null>();

    const fetchAllBookings = async () => {
        const { data: bookings, error } = await supabase
        .from("bookings")
        .select(`
            id,
            profiles (name, phone),
            parking_lots (id, name),
            parking_slots (id, lotId, slot_name),
            bookingTime,
            BookingTimeEnd,
            status
        `)
        .order('id', {ascending: true} )

        if(error) {
            toast.error(`Error fetching bookings ${error.message}`)
        } else {
            setBookingData(bookings);
            // console.log(bookings);
        }
    }

    useEffect(() => {
        fetchAllBookings();
    })
            

    return (
        <>
        <Header
        title="Manage All Bookings" />
        <div className="p-[3em]">
            {bookingData ? (
                <>
                <h3 className="font-bold text-lg mb-2">All Bookings</h3>
                <div className="overflow-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead></TableHead>
                                <TableHead>Customer Name</TableHead>
                                <TableHead>Contact Information</TableHead>
                                <TableHead>Booking Id</TableHead>
                                <TableHead>Parking Lot</TableHead>
                                <TableHead>Parking Slot</TableHead>
                                <TableHead>Booking Start Time</TableHead>
                                <TableHead>Booking End Time</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {bookingData.length ?
                            bookingData.map((data:bookingDataType, index:number) =>
                                <BookingRow 
                                key={data.id} 
                                data={data} 
                                index={index}
                                onSuccessfullSubmit={() => fetchAllBookings()} 
                                />
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={8}>
                                        <p className="text-center">Nothing to Show.</p>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
                </>
            ) : (
                <p>Fetching Data...</p>
            )}
        </div>
        </>
    )
}