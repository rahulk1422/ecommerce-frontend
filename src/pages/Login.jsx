import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authStore";
import { loginUser } from "../services/authService";
import Button from "../components/common/Button";

const inputStyle =
  "w-full border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary";

function Login() {
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();
  const from = Location.state?.from || "/";
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    setServerError("");

    try {
      const result = await loginUser(data);
      login(result.user, result.token);
      toast.success("Logged in successfully");

      if (result.user.role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate(from);
      }
    } catch (err) {
      if (err.response && err.response.status === 401) {
        setServerError(err.response.data.message);
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="border border-gray-200 rounded-2xl p-8">

        <h1 className="text-2xl font-bold text-dark text-center mb-6">
          Welcome Back
        </h1>

        {serverError && (
          <p className="bg-red-50 text-danger text-sm rounded-lg px-3 py-2 mb-4">
            {serverError}
          </p>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              Email <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              placeholder="Enter your email"
              className={inputStyle}
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: "Enter a valid email address",
                },
              })}
            />
            {errors.email && (
              <p className="text-sm text-danger mt-1">{errors.email.message}</p>
            )}
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-1">
              Password <span className="text-danger">*</span>
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              className={inputStyle}
              {...register("password", { required: "Password is required" })}
            />
            {errors.password && (
              <p className="text-sm text-danger mt-1">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : "Login"}
          </Button>
        </form>

        <p className="text-sm text-gray-500 text-center mt-5">
          New here?{" "}
          <Link to="/register" className="text-primary font-medium">
            Register
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;