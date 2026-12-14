import { useState } from "react";
import { useNavigate } from "react-router";

// رابط اللوغو المباشر من Google Drive
const LOGO_URL = "https://lh3.googleusercontent.com/d/1Hr7FbkhwNPyFpEeSUKgdhF5XPBOgSmdg";

export function WelcomePage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/dashboard");
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ backgroundColor: "#F9FFF0" }}
    >
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-4">
          <img
            src={LOGO_URL}
            alt="Tawelti"
            className="w-44 h-44 object-contain drop-shadow-xs"
          />
        </div>

        {!isSignUp && (
          <div className="text-center mb-6 px-4">
            <h2 className="mb-2 text-xl font-bold text-gray-900">
              Welcome to Tawelti Partner Portal
            </h2>
            <p className="text-sm text-gray-600">
              Join our growing network of successful venues. Manage bookings, track revenue,
              and grow your business with our seamless reservation platform.
            </p>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-center mb-6 text-xl font-bold text-gray-900">
            {isSignUp ? "Partner Sign Up" : "Partner Sign In"}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp ? (
              <>
                <div>
                  <label className="block mb-2 text-sm font-medium">Venue Type</label>
                  <select
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                    required
                  >
                    <option value="">Select venue type</option>
                    <option value="tourist">Tourist Restaurant</option>
                    <option value="luxury">Luxury Dining</option>
                    <option value="casual">Fast/Casual Restaurant</option>
                    <option value="cafe">Cafe</option>
                    <option value="coffee">Coffee House</option>
                    <option value="dessert">Dessert Shop</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Partnership Type</label>
                  <select
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                    required
                  >
                    <option value="">Select partnership type</option>
                    <option value="bookings-preorders">Bookings and Pre-orders Partnership</option>
                    <option value="preorders-only">Pre-orders Only</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block mb-2 text-sm font-medium">City</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                      placeholder="City"
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium">District</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                      placeholder="District"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Street Name</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                    placeholder="Street name"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Known Location Name</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                    placeholder="e.g., Near Central Park"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Phone Number</label>
                  <input
                    type="tel"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                    placeholder="+1234567890"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Venue Email</label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                    placeholder="venue@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Owner Name</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                    placeholder="Full name"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Owner Email</label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                    placeholder="owner@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Password</label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                    placeholder="Create password"
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block mb-2 text-sm font-medium">Email</label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Password</label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                    placeholder="Enter password"
                    required
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-lg font-semibold transition-all hover:brightness-95 shadow-xs"
              style={{ backgroundColor: "#bdff00", color: "#1a1a1a" }}
            >
              {isSignUp ? "Create Account" : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-sm font-medium hover:underline"
              style={{ color: "#00aaff" }}
            >
              {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}