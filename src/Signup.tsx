import { useForm } from 'react-hook-form'
import { Card, CardHeader, CardContent, CardTitle, CardFooter } from './components/ui/card';
import { Label } from './components/ui/label';
import { Input } from './components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from './components/ui/select';
import { Button } from './components/ui/button';
import { supabase } from './SupabaseClient';
import { toast } from 'sonner';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

type FormType = {
    fullname: string,
    email: string,
    phone: number,
    password: string,
    state: string
    accepted_terms: boolean
}

const pakistanStates = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Gilgit-Baltistan",
  "Azad Jammu and Kashmir",
  "Islamabad Capital Territory"
]

export default function Signup() {
    const { register, handleSubmit, formState: { errors, isSubmitting }, setValue, trigger, reset } = useForm<FormType>();
    const navigate = useNavigate();

    useEffect(() => {
        const checkSession = async () => {
            const { data : { session } } = await supabase.auth.getSession();
            console.log(session);
            if(session?.user) {
                navigate('/')
            }
        }

        checkSession();
    })

    const onSubmit = async (data: FormType) => {
        const { email, password, fullname, phone, state, accepted_terms } = data

        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: undefined,
            },

        })

        if(signUpError) {
            toast.error("Signup Failed. "+signUpError.message)
            return
        }
        
        const user = signUpData.user
        if(user) {
            const { error: profileError } = await supabase
            .from("profiles")
            .upsert({
                id: user.id,
                name: fullname,
                phone: phone,
                state: state,
                terms_accepted: accepted_terms,
            }, { onConflict: 'id' });

            if (profileError) {
                toast.error("Profile Update Failed");
                console.error(profileError)
            } else {
                toast.success("Signup successful and profile saved!");
                reset();
            }
        }
        // console.log(signUpData.session)
        // const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        //     email,
        //     password,
        // });
        // if (loginError) {
        //     toast.error(loginError.message);
        //     return;
        // }
    }
    return (
        <>
        <div className='bg-secondary p-10'>
            <Card className='w-100 m-auto'>
                <CardHeader>
                    <CardTitle className='text-xl font-bold'>Sign Up</CardTitle>
                </CardHeader>
                <CardContent>
                    <form className='space-y-5' onSubmit={handleSubmit(onSubmit)}>
                        <div className='grid gap-3 '>
                            <Label htmlFor='fullname'>Full Name</Label>
                            <Input 
                            type='text'
                            {...register("fullname", {required: "Field is required"})}
                            />
                            {errors.fullname && <p className='text-red-500'>{errors.fullname.message}</p>}
                        </div>
                        <div className='grid gap-3 '>
                            <Label htmlFor='email'>Email Address</Label>
                            <Input 
                            type='email'
                            {...register("email", {required: "Email is required"})}
                            />
                            {errors.email && <p className='text-red-500'>{errors.email.message}</p>}
                        </div>
                        <div className='grid gap-3 '>
                            <Label htmlFor='phone'>Phone Number</Label>
                            <Input 
                            type='tel'
                            {...register("phone", {
                                required: "Phone number is required",
                                pattern: {
                                    value: /^[0-9]{11}$/,
                                    message: "Enter a valid 11-digit number"
                                }
                            })}
                            />
                            {errors.phone && <p className='text-red-500'>{errors.phone.message}</p>}
                        </div>
                        <div className='grid gap-3 '>
                            <Label htmlFor='password'>Password</Label>
                            <Input 
                            type='password'
                            {...register("password", {
                                required: "Password is required",
                            })}
                            />
                            {errors.password && <p className='text-red-500'>{errors.password.message}</p>}
                        </div>
                        <div className='grid gap-3 '>
                            <Label htmlFor='state'>State</Label>
                            <Select 
                            onValueChange={value => {
                                setValue("state", value, { shouldValidate: true })
                                trigger("state")
                            }}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select State" />
                                </SelectTrigger>
                                <SelectContent className='bg-white'>
                                    {pakistanStates.map(state => (
                                        <SelectItem key={state} value={state}>{state}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.state && <p className='text-red-500'>{errors.state.message}</p>}
                        </div>
                        <div>
                            <div className="flex items-start gap-2 ">
                                <input
                                type="checkbox"
                                {...register("accepted_terms", { required: "You must accept the terms and conditions to register." })}
                                />
                                <Label htmlFor="accepted_terms">I agree to the Terms and Conditions</Label>
                            </div>
                            {errors.accepted_terms && <p className="text-red-500 text-sm">{errors.accepted_terms.message}</p>}
                        </div>
                        <div className="flex flex-col gap-3">
                            <Button type="submit" className="w-full" disabled={isSubmitting}>
                                {isSubmitting ? 'Signing Up...' : 'Sign Up'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                <CardFooter className='text-right block'>
                    <p>Already have an account, <Link className='text-[blue]' to="/signin">Sign in</Link></p>
                </CardFooter>
            </Card>
        </div>
        </>
    )
}