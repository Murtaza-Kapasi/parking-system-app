import { useEffect, useState } from "react"
import Header from "./Header"
import { supabase } from "./SupabaseClient"
import { useUser } from "./UserContext"
import { Table, TableHeader, TableBody, TableHead, TableCell, TableRow } from "./components/ui/table"
import { toast } from "sonner"
import { Button } from "./components/ui/button"
import { Dialog, DialogHeader, DialogTitle, DialogContent } from "./components/ui/dialog"
import { useForm } from "react-hook-form"
import { Textarea } from "./components/ui/textarea"
import { Input } from "./components/ui/input"

type bookingDataType = {
    id: number
    bookingTime: string,
    BookingTimeEnd: string,
    parking_lots: {
        name: string
    },
    parking_slots: {
        slot_name: string
        id: number
    },
    status: string,
    SessionStartTime: string | null,
    SessionEndTime: string | null,
}

type FormType = {
    message: string,
    bookingId: number
}

export default function Bookings() {
    const { user } = useUser();
    console.log(user)
    const userId = user?.id

    const [ bookingData, setbookingData ] = useState<bookingDataType[] | null>(null);
    
    const [ DeletingId, setDeletingId ] = useState<number | null>(null); 
    const [ startingId, setStartingId ] = useState<number | null>(null); 
    const [ endingId, setEndingId ] = useState<number | null>(null); 
    
    const [getnow, setGetNow] = useState(getGMTPlus5Time());

    const [ showFeedback, setShowFeedback ] = useState(false); 
    const [ feedbackBookingId, setFeedbackBookingId ] = useState<number | null>(); 
    const { register, formState: { isSubmitting }, handleSubmit, reset } = useForm<FormType>();
    console.log(bookingData);

    useEffect(() => {
        if (!userId) return;

        const fetchbookings = async () => {
            const { data: bookings, error } = await supabase
            .from("bookings")
            .select(`
                id,
                bookingTime,
                BookingTimeEnd,
                status,
                parking_lots (name),
                parking_slots (slot_name, id),
                SessionStartTime,
                SessionEndTime
            `)
            .order('id', { ascending: false })
            .eq('userId', userId)
            .neq('status', 'cancelled')
            
            if(error) {
                toast.error(`Fetching Error: ${error.message}`)
            } else {
                console.log(bookings)
                setbookingData(bookings)
            }
        }

        fetchbookings();
    }, [userId])

    useEffect(() => {
        const interval = setInterval(() => {
            const updateNow = () => {
                setGetNow(getGMTPlus5Time());
            }
            updateNow();

            const checkAndUpdateBookings = async () => {
                for (const booking of bookingData || []) {
                    const end = booking.BookingTimeEnd;
                    const now = getGMTPlus5Time();

                    if (now > end && booking.status === "active") {
                        const { error: updBookError } = await supabase
                        .from("bookings")
                        .update({ status: "missed" })
                        .eq("id", booking.id)
                        .select()

                        if(updBookError) {
                            toast.error(updBookError.message)
                        }

                        const { error: updSlotError } = await supabase
                        .from("parking_slots")
                        .update({ status: "Available" })
                        .eq("id", booking.parking_slots?.id)

                        if(updSlotError) {
                            toast.error(updSlotError.message);
                            return
                        }

                        setbookingData((prev) => 
                            prev 
                            ? prev.map(item => (
                                item.id === booking.id
                                ? {...item, status: "missed", SessionEndTime: now } 
                                : item 
                            ) ) 
                            : null
                        )
                    }
                }
            }
            checkAndUpdateBookings();

            const checkAlertSession = () => {
                for (const booking of bookingData || []) {
                    const endTimeString = booking.BookingTimeEnd;
                    const correctedISO = endTimeString.replace("+00:00", "+05:00");
                    const endTime = new Date(correctedISO);

                    const now = new Date();

                    const timeDifference = endTime.getTime() - now.getTime();
                    const diffMins = timeDifference /1000/60;
                    
                    if(booking.status === "ongoing" && diffMins <= 5 && diffMins > 4.75 ) {
                        toast.warning(`${Math.round(diffMins)}min remaining for ${booking.parking_lots?.name} ${booking.parking_slots?.slot_name} slot.`)
                    }

                    // console.log("diffMins ",diffMins)
                } 
            }
            checkAlertSession();
        }, 15000);

        return () => clearInterval(interval);
    }, [bookingData]);

    const handleDelete = async (id:number, slotId: number) => {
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

        const { error: updSlotError } = await supabase
        .from("parking_slots")
        .update({ status: "Available" })
        .eq("id", slotId)

        if(updSlotError) {
            toast.error(updSlotError.message);
            return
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

    const rendersession = (data: bookingDataType) => {
        const now = getGMTPlus5Time();
        const bookingTime = data?.bookingTime
        const bookingEndTime = data?.BookingTimeEnd

        if(now < bookingTime) return `Available after Booking time Starts`    

        if(now >= bookingTime && now < bookingEndTime) {
            if ( data.status === "active" ) return (
                <Button 
                variant="default" 
                disabled={startingId === data.id}
                onClick={() => handleStartSession(data.id, data.parking_slots?.id)}>
                    {startingId === data.id ? "Starting..." : "Start Ticket"}
                </Button>
            )
            if ( data.status === "ongoing" ) return (
                <Button 
                variant="default"
                disabled={endingId === data.id}
                onClick={() => handleEndSession(data.id, data.parking_slots?.id)}>
                    {endingId === data.id ? "Ending..." : "End Ticket"}
                </Button>
            )
            if ( data.status === "completed" ) return "Session Completed"
        }

        if (now >= bookingEndTime) {
            if ( data.status === "active" || data.status === "missed" ) return "You missed your session";
            if ( data.status === "completed" ) return "Session Ended";
            if ( data.status === "ongoing" ) return (
                <Button 
                variant="default"
                disabled={endingId === data.id}
                onClick={() => handleEndSession(data.id, data.parking_slots?.id)}>
                    {endingId === data.id ? "Ending..." : "End Ticket"}
                </Button>
            )
        }

        return "Unknown State";
    }
    
    const handleEndSession = async (id: number, slotId: number) => {
        setEndingId(id);
        const now = getGMTPlus5Time();

        const { error: updBookError } = await supabase
        .from("bookings")
        .update({ status: "completed", SessionEndTime: now })
        .eq("id", id)
        .select()

        if(updBookError) {
            toast.error(updBookError.message)
        }

        const { error: updSlotError } = await supabase
        .from("parking_slots")
        .update({ status: "Available" })
        .eq("id", slotId)

        if(updSlotError) {
            toast.error(updSlotError.message);
            return
        }

        setbookingData((prev) => 
            prev 
            ? prev.map(item => (
                item.id === id 
                ? {...item, status: "completed", SessionEndTime: now } 
                : item 
            ) ) 
            : null
        )

        setEndingId(null)
        setFeedbackBookingId(id)
        setShowFeedback(true)
    }

    const handleStartSession = async (id: number, slotId: number) => {
        setStartingId(id);
        const now = getGMTPlus5Time();

        const { error: updBookError } = await supabase
        .from('bookings')
        .update({ status: 'ongoing', SessionStartTime: now })
        .eq('id', id)
        .select()
        
        if(updBookError) {
            toast.error(updBookError.message)
            return;
        }

        const { error: updSlotError } = await supabase
        .from("parking_slots")
        .update({ status: "Booked" })
        .eq("id", slotId)

        if(updSlotError) {
            toast.error(updSlotError.message);
            return
        }

        setbookingData((prev) => 
            prev 
            ? prev.map(item => (
                item.id === id 
                ? {...item, status: "ongoing", sessionStartTime: now } 
                : item 
            ) ) 
            : null
        )
        setStartingId(null);
    }

    const onSubmit = async (data: FormType) => {
        console.log(data);

        
        const { error } = await supabase
        .from('feedbacks')
        .insert([
            { userId: userId, bookingId: data.bookingId, message: data.message },
        ])
        .select()
        
        if(error) {
            toast.error(`Failed to submit: ${error.message}`)
        } else {
            reset();
            setFeedbackBookingId(null)
            setShowFeedback(false);
            toast.success("Thanks for submitting Feedback!");
        }
        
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
                            <TableHead>Booking End Time</TableHead>
                            <TableHead>Action</TableHead>
                            <TableHead>Session</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {bookingData.length ? 
                            bookingData.map((data:bookingDataType, index:number) =>
                                <TableRow key={data.id}>
                                    <TableCell>{index + 1 }</TableCell>
                                    <TableCell>{data?.parking_lots?.name ?? "No Parking Lot"}</TableCell>
                                    <TableCell>{data?.parking_slots?.slot_name}</TableCell>
                                    <TableCell>{data?.bookingTime}</TableCell>
                                    <TableCell>{data?.BookingTimeEnd}</TableCell>
                                    <TableCell>
                                        {data?.status === "active" 
                                            ? <Button onClick={() => handleDelete(data.id, data?.parking_slots?.id)}>
                                                {DeletingId === data.id ? "Deleting..." : "Cancel Booking"}
                                            </Button> 
                                            : data?.status === "missed" 
                                                ? "Booking missed"
                                                : data?.status === "ongoing" 
                                                ? "Ongoing" : "Booking Completed"
                                        }
                                    </TableCell>
                                    <TableCell>
                                        {rendersession(data)}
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

                <Dialog open={showFeedback} onOpenChange={setShowFeedback}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="mb-3">Submit Your Feedback</DialogTitle>
                            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
                                <Input 
                                type="hidden"
                                value={feedbackBookingId ?? ''}
                                {...register("bookingId")} />
                                <div className="grid gap-3">
                                    <Textarea   
                                    placeholder="Message"
                                    {...register("message", {required: "Field is required"})}
                                    />
                                </div>
                                <div className="flex flex-col gap-3">
                                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                                        {isSubmitting ? 'Submitting...' : 'Submit'}
                                    </Button>
                                </div>
                            </form>
                        </DialogHeader>
                    </DialogContent>
                </Dialog>
                </>
            ) : (
                <p>Fetching Data...</p>
            )}
        </div>
        </>
    )
}