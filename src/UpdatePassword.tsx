import { useForm } from "react-hook-form"
import { Card, CardHeader, CardContent, CardTitle } from "./components/ui/card"
import { Label } from "./components/ui/label";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";
import { supabase } from "./SupabaseClient";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

type FormData = {
    password: string
}

export default function UpdatePassword(){
    const { register, formState: {isSubmitting}, handleSubmit } = useForm<FormData>();
    const navigate = useNavigate();

    useEffect(() => {
        const checkSession = async () => {
            const { data : { session } } = await supabase.auth.getSession();
            console.log("session: ",session);
            if(!session?.user) {
                navigate('/signin')
            }
        }

        checkSession();
    })

    const onSubmit = async (data: FormData) => {
        const { password } = data
        console.log(password);
        const { error } = await supabase.auth.updateUser({ password });

        if(error) {
            toast.error(error.message)
        } else {
            toast.success("Password updated Successfully!");
            navigate('/');
        }

    }

    return (
        <div className='bg-secondary p-10'>
            <Card className="w-100 m-auto">
                <CardHeader>
                    <CardTitle className="text-xl font-bold">Update Password</CardTitle>
                </CardHeader>
                <CardContent>
                    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
                        <div className="grid gap-3">
                            <Label>New Password</Label>
                            <Input 
                            type="password"
                            {...register("password", {required: "Password is required"})}
                            />
                        </div>
                        <div className="flex flex-col gap-3">
                            <Button type="submit" className="w-full" disabled={isSubmitting}>
                                {isSubmitting ? 'Updating...' : 'Update Password'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}