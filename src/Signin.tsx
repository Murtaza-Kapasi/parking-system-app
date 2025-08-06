import { Label } from "@radix-ui/react-label";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "./components/ui/card";
import { Input } from "./components/ui/input";
import { useForm } from "react-hook-form";
import { Button } from "./components/ui/button";
import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import ReCAPTCHA from 'react-google-recaptcha'
import { supabase } from "./SupabaseClient";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

type FormType = {
    email: string,
    password: string
}

export default function Signin() {
    const { register, handleSubmit, formState: { isSubmitting }, watch } = useForm<FormType>();
    const [showPassword, setshowPassword] = useState(false)
    const [recaptcha, setrecaptcha] = useState<string | null>(null)
    const navigate = useNavigate();

    useEffect(() => {
        const checkSession = async () => {
            const { data : { session } } = await supabase.auth.getSession();
            console.log("session: ",session);
            if(session?.user) {
                navigate('/')
            }
        }

        checkSession();
    })

    const onSubmit = async (data: FormType) => {
        const { email, password } = data

        const { error: loginError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (loginError) {
            toast.error(loginError.message);
            return;
        } else {
            toast.success("Successfully Logged In!");
            navigate('/');
        }
    }

    function handleRecaptcha(token: string | null) {
        setrecaptcha(token);
    }

    const handleforgetpassword = async () => {
        const email = watch("email");

        if (!email) {
            toast.error("Enter your Email Address first");
        }

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: 'http://localhost:5173/update-password',
        })

        if(error) {
            toast.error(error.message);
        } else {
            toast.success("Password reset link sent to your email.");
        }
    }

    const emailW = watch("email");
    const passW = watch("password");
    const ShowCaptcha = emailW?.trim() && passW?.trim();

    return (
        <div className='bg-secondary p-10'>
            <Card className="w-100 m-auto">
                <CardHeader>
                    <CardTitle className='text-xl font-bold'>Sign In</CardTitle>
                </CardHeader>
                <CardContent>
                    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
                        <div className="grid gap-3">
                            <Label>Email Address</Label>
                            <Input 
                            type="email"
                            {...register("email", {required: "Email is required"})}
                            />
                        </div>
                        <div className="grid gap-3">
                            <Label>Password</Label>
                            <div className="relative">
                                <Input 
                                type={showPassword ? 'text' : 'password'}
                                {...register("password", {required: "Password is required"})}
                                />
                                <Button className="absolute right-0 top-0" variant="ghost" onClick={() => setshowPassword(!showPassword)}>
                                    {showPassword ? <EyeOff /> : <Eye />}
                                </Button>
                            </div>
                            <div className="text-end">
                                <Button 
                                variant="link"
                                type="button"
                                onClick={handleforgetpassword}>Forget Password</Button>
                            </div>
                        </div>
                        {ShowCaptcha &&
                            <ReCAPTCHA
                            sitekey="6Le_D5crAAAAAHGsijKtGUrFIkQESxJgYPimPuuO"
                            onChange={handleRecaptcha} />
                        }
                        <div className="flex flex-col gap-3">
                            <Button type="submit" className="w-full" disabled={isSubmitting || !recaptcha}>
                                {isSubmitting ? 'Signing In...' : 'Sign In'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                <CardFooter className='text-right block'>
                    <p>Don't have an account, <Link className='text-[blue]' to="/signup">Register</Link></p>
                </CardFooter>
            </Card>
        </div>
    )
}