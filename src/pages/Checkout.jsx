import { Link, useNavigate } from "react-router-dom";
import { useCartStore } from "../store/CartStore";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import Button from "../components/common/Button";
import { createOrder } from "../services/orderService";

const inputStyle = "w-full border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary";

function Checkout() {
    const items = useCartStore((state) => state.items);
    const clearCart = useCartStore((state) => state.clearCart);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        defaultValues: { payment: "card" },
    });

    let subtotal = 0;

    for (const item of items) {
        subtotal = subtotal + item.price * item.quantity;
    }

    let shipping = 6;
    if (subtotal >= 50) {
        shipping = 0;
    }
    const total = subtotal + shipping;

    const onSubmit = async (data) => {
        const orderData = {
            fullName: data.fullName,
            phone: data.phone,
            email: data.email,
            address: data.address,
            notes: data.notes,
            paymentMethod: data.payment,
            items: items.map((item) => ({
                productId: item.id,
                quantity: item.quantity,
            })),
        };

        try {
            await createOrder(orderData);
            clearCart();
            toast.success("Order placed successfully!");
            navigate("/orders");
        } catch (err) {
            const status = err.response ? err.response.status : null;
            const body = err.response ? err.response.data : {};

            if (status === 400 && body.message) {
                toast.error(body.message);
            } else if (status === 400) {
                const fields = ["fullName", "phone", "email", "address"];
                for (const field of fields) {
                    if (body[field]) {
                        setError(field, { type: "server", message: body[field] });
                    }
                }
            } else if (status !== 401) {
                toast.error("Something went wrong. Please try again.");
            }
        }
    };

    if (items.length === 0) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-20 text-center">
                <p className="text-gray-500 mb-4">Your cart is empty.</p>
                <Link to="/shop" className="text-primary font-medium">
                    Go to Shop
                </Link>
            </div>
        );
    }
    return (
        <div className="max-w-7xl mx-auto px-4 py-10">
            <h1 className="text-3xl font-bold text-dark mb-8">Checkout</h1>

            <div className="grid lg:grid-cols-2 gap-10">
                {/* left : shipping form */}
                <form onSubmit={handleSubmit(onSubmit)}>
                    <h2 className="text-xl font-semibold text-dark mb-4">Shipping Address</h2>

                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Full Name <span className="text-danger">*</span></label>
                        <input
                            type="text"
                            placeholder="Enter your full name"
                            className={inputStyle}
                            {...register("fullName", {
                                required: "Full name is required",
                                minLength: { value: 3, message: "Name must be at least 3 characters" }
                            }
                            )}
                        />
                        {errors.fullName && (
                            <p className="text-sm text-danger mt-1">{errors.fullName.message}</p>
                        )}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Phone Number <span className="text-danger">*</span></label>
                        <div className="flex">
                            <span className="border border-r-0 border-gray-300 rounded-l-xl px-3 py-2 text-gray-500">+91</span>
                            <input type="text"
                                placeholder="10-digit number"
                                className="w-full border border-gray-300 rounded-r-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"

                                {...register("phone", {
                                    required: "Phone number is required",
                                    pattern: {
                                        value: /^[0-9]{10}$/,
                                        message: "Enter a valid 10-digit phone number",
                                    },
                                })}
                            />
                        </div>
                        {errors.phone && (
                            <p className="text-sm text-danger mt-1">{errors.phone.message}</p>
                        )}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Email (optional)</label>
                        <input
                            type="text"
                            placeholder="Enter your email"
                            className={inputStyle}
                            {...register("email", {
                                pattern: {
                                    value: /^\S+@\S+\.\S+$/,
                                    message: "Enter a valid email address"
                                },
                            })}
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Address <span className="text-danger">*</span></label>
                        <textarea
                            rows="3"
                            className={inputStyle}
                            {...register("address", {
                                required: "Address is required",
                                minLength: {
                                    value: 10,
                                    message: "Please enter your full address"
                                },
                            })}
                        />
                        {errors.address && (
                            <p className="text-sm text-danger mt-1">{errors.address.message}</p>
                        )}
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">Order notes (optional)</label>
                        <textarea
                            rows="2"
                            placeholder="Share your notes"
                            className={inputStyle}
                            {...register("notes")}
                        />
                    </div>

                    <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? "Placing order..." : "Place Order"}
                    </Button>
                </form>

                {/* Right: order Summery */}
                <div className="bg-gray-bg rounded-xl p-6 h-fit">
                    <h2 className="text-xl font-semibold text-dark mb-4 text-center">Your Order</h2>

                    <div className="space-y-3 mb-6">
                        {items.map((item) => (
                            <div className="flex items-center gap-3" key={item.id}>
                                <img src={item.image}
                                    alt={item.name}
                                    className="w-14 h-14 object-contain bg-white rounded-lg"
                                />

                                <div className="flex-1">
                                    <p className="text-sm font-medium text-dark">{item.name}</p>
                                    <p className="text-xs text-gray-500">{item.quantity}</p>
                                </div>
                                <p className="text-xs font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                        ))}
                    </div>

                    <h3 className="font-medium text-dark mb-2">How you'll pay</h3>
                    <div className="space-y-2 mb-6">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input type="radio" value="card" className="accent-primary" {...register("payment")} />
                            Credit / Debit Card
                        </label>

                        <label className="text-sm flex items-center gap-2 cursor-pointer">
                            <input type="radio" value="paypal" className="accent-primary" {...register("payment")} />
                            Paypal
                        </label>
                    </div>

                    <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-500">Subtotal</span>
                        <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Shipping</span>
                        <span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                    </div>
                    <div className="flex justify-between font-bold text-dark border-t border-gray-200 pt-4">
                        <span>Total ({items.length} items)</span>
                        <span>${total.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Checkout;