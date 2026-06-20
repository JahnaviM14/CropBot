import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

const cropImages: Record<string, string> = {
  apple: "/images/apple.jpg",
  banana: "/images/banana.jpg",
  blackgram: "/images/blackgram.jpg",
  chickpea: "/images/chickpea.jpg",
  coconut: "/images/coconut.jpg",
  coffee: "/images/coffee.jpg",
  cotton: "/images/cotton.jpg",
  grapes: "/images/grapes.jpg",
  jute: "/images/jute.jpg",
  kidneybeans: "/images/kidneybeans.jpg",
  lentil: "/images/lentil.jpg",
  maize: "/images/maize.jpg",
  mango: "/images/mango.jpg",
  mothbeans: "/images/mothbeans.jpg",
  mungbean: "/images/mungbean.jpg",
  muskmelon: "/images/muskmelon.jpg",
  orange: "/images/orange.jpg",
  papaya: "/images/papaya.jpg",
  pigeonpeas: "/images/pigeonpeas.jpg",
  pomegranate: "/images/pomegranate.jpg",
  rice: "/images/rice.jpg",
  watermelon: "/images/watermelon.jpg",
};

const Chat = () => {
  const [messages, setMessages] = useState<
    {
      sender: string;
      text: string;
      image?: string;
    }[]
  >([
    {
      sender: "bot",
      text: "👋 Hi! Please enter the soil values for Nitrogen (N), Phosphorus (P), Potassium (K), Temperature, Humidity, pH, and Rainfall.",
    },
  ]);

  const [input, setInput] = useState("");
  const [userName, setUserName] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Get logged-in user
  useEffect(() => {
    const getUser = async () => {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data?.user) {
        navigate("/auth");
        return;
      }

      setUserName(
        data.user.user_metadata?.name ||
          data.user.email?.split("@")[0] ||
          "User"
      );
    };

    getUser();
  }, [navigate]);

  // Sign out
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  // Send Message
  const sendMessage = async () => {
    if (!input.trim()) return;

    const currentInput = input;

    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text: currentInput,
      },
    ]);

    // Clear input immediately
    setInput("");

    try {
      // Greeting
      if (currentInput.toLowerCase().includes("hi")) {
        setMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text: "🌱 Hello! Please enter your soil details like:\nN:90 P:40 K:45 temp:25 hum:80 ph:6.5 rain:200\nor simply:\n90 40 45 25 80 6.5 200",
          },
        ]);
      }

      // Soil values
      else if (currentInput.match(/\d/)) {
        const numbers = currentInput.match(/[\d.]+/g)?.map(Number);

        if (!numbers || numbers.length < 7) {
          setMessages((prev) => [
            ...prev,
            {
              sender: "bot",
              text: "⚠️ Please enter all 7 values:\nN, P, K, Temperature, Humidity, pH, Rainfall",
            },
          ]);
          return;
        }

        const [N, P, K, temperature, humidity, ph, rainfall] = numbers;

        // Validate values
       const errors = [];

if (N < 0 || N > 200)
  errors.push(`Nitrogen (N) = ${N} (Valid: 0 - 200)`);

if (P < 0 || P > 200)
  errors.push(`Phosphorus (P) = ${P} (Valid: 0 - 200)`);

if (K < 0 || K > 200)
  errors.push(`Potassium (K) = ${K} (Valid: 0 - 200)`);

if (temperature < 0 || temperature > 60)
  errors.push(`Temperature = ${temperature}°C (Valid: 0°C - 60°C)`);

if (humidity < 0 || humidity > 100)
  errors.push(`Humidity = ${humidity}% (Valid: 0% - 100%)`);

if (ph < 0 || ph > 14)
  errors.push(`pH = ${ph} (Valid: 0 - 14)`);

if (rainfall < 0 || rainfall > 500)
  errors.push(`Rainfall = ${rainfall} mm (Valid: 0 - 500 mm)`);

if (errors.length > 0) {
  setMessages((prev) => [
    ...prev,
    {
      sender: "bot",
      text:
        "⚠️ Invalid values detected:\n\n" +
        errors.map((e) => `• ${e}`).join("\n"),
    },
  ]);
  return;
}
        // Show entered values
        setMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text: `🧾 You entered:

N = ${N}
P = ${P}
K = ${K}
Temperature = ${temperature}°C
Humidity = ${humidity}%
pH = ${ph}
Rainfall = ${rainfall} mm

🌿 Analyzing soil conditions...`,
          },
        ]);

        // Call backend
        const response = await fetch(
          "http://127.0.0.1:8000/predict",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              N,
              P,
              K,
              temperature,
              humidity,
              ph,
              rainfall,
            }),
          }
        );

        const data = await response.json();

    if (data.recommended_crop) {
  const crop = data.recommended_crop.toLowerCase();

  setMessages((prev) => [
    ...prev,
    {
      sender: "bot",
      text: `🌾 Recommended Crop: ${data.recommended_crop}`,
      image: cropImages[crop],
    },
  ]);
} else {
          throw new Error("No crop recommendation returned.");
        }
      }

      // Invalid input
      else {
        setMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text: "🤖 Please enter valid soil values or type 'hi'.",
          },
        ]);
      }
    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "⚠️ Unable to fetch crop recommendation. Please check if the FastAPI server is running.",
        },
      ]);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-green-50">
      <div className="w-full max-w-2xl h-[85vh] bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden border border-green-100">

        {/* Header */}
        <div className="bg-green-600 text-white py-4 px-6 flex justify-between items-center">
          <h1 className="text-xl font-bold">🌾 CropBot Assistant</h1>

          <div className="text-sm flex items-center gap-2">
            {userName && (
              <span>
                Welcome, <strong>{userName}</strong> 👋
              </span>
            )}

            <button
              onClick={handleSignOut}
              className="ml-2 bg-white text-green-700 px-3 py-1 rounded hover:bg-green-100 text-sm font-medium"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 bg-green-50">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`my-2 flex ${
                msg.sender === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
  className={`px-4 py-2 rounded-xl max-w-[75%] ${
    msg.sender === "user"
      ? "bg-green-600 text-white"
      : "bg-gray-200 text-gray-900"
  }`}
>
  <p className="whitespace-pre-line text-sm">
    {msg.text}
  </p>

  {msg.image && (
    <img
      src={msg.image}
      alt="crop"
      className="mt-3 w-56 h-40 object-cover rounded-lg border"
    />
  )}
</div>
            </div>
          ))}

          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="flex p-4 border-t bg-white">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) =>
              e.key === "Enter" && sendMessage()
            }
            placeholder="Enter soil values..."
            className="flex-grow p-3 border rounded-l-lg focus:outline-none text-sm"
          />

          <button
            onClick={sendMessage}
            className="bg-green-600 hover:bg-green-700 text-white px-5 rounded-r-lg"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;