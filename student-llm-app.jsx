import { useState } from "react";

// ============================================================
// STEP 1: THE DATASET — This is the LLM's "memory" / knowledge base.
// All 50 students are stored here. Claude will ONLY answer from this data.
// ============================================================
const STUDENT_DATASET = [
  { student_name: "Aarav Sharma", roll_number: "CS001", department: "CSE", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Machine Learning", preferred_learning_style: "Visual", technical_skills: ["Python", "TensorFlow", "SQL"], study_time_preference: "Night", certification: "Google ML Crash Course", internship_experience: "Yes - Infosys", birth_place: "Mumbai", hobby: "Chess" },
  { student_name: "Priya Reddy", roll_number: "CS002", department: "CSE", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Web Development", preferred_learning_style: "Hands-on", technical_skills: ["React", "Node.js", "MongoDB"], study_time_preference: "Morning", certification: "AWS Cloud Practitioner", internship_experience: "Yes - TCS", birth_place: "Hyderabad", hobby: "Painting" },
  { student_name: "Rohan Verma", roll_number: "EC001", department: "ECE", age: 19, year_of_study: 1, graduation_year: 2027, academic_interest: "Embedded Systems", preferred_learning_style: "Reading", technical_skills: ["C", "Arduino", "MATLAB"], study_time_preference: "Evening", certification: "NPTEL Embedded Systems", internship_experience: "No", birth_place: "Delhi", hobby: "Photography" },
  { student_name: "Sneha Iyer", roll_number: "CS003", department: "CSE", age: 22, year_of_study: 4, graduation_year: 2024, academic_interest: "Data Science", preferred_learning_style: "Visual", technical_skills: ["Python", "R", "Tableau"], study_time_preference: "Morning", certification: "IBM Data Science", internship_experience: "Yes - Wipro", birth_place: "Chennai", hobby: "Dancing" },
  { student_name: "Karan Mehta", roll_number: "ME001", department: "MECH", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Thermodynamics", preferred_learning_style: "Hands-on", technical_skills: ["AutoCAD", "SolidWorks", "ANSYS"], study_time_preference: "Afternoon", certification: "CATIA Basics", internship_experience: "No", birth_place: "Pune", hobby: "Cricket" },
  { student_name: "Anjali Singh", roll_number: "IT001", department: "IT", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Cybersecurity", preferred_learning_style: "Practical", technical_skills: ["Kali Linux", "Wireshark", "Python"], study_time_preference: "Night", certification: "CEH v11", internship_experience: "Yes - HCL", birth_place: "Lucknow", hobby: "Reading" },
  { student_name: "Vikram Nair", roll_number: "CV001", department: "CIVIL", age: 22, year_of_study: 4, graduation_year: 2024, academic_interest: "Structural Engineering", preferred_learning_style: "Visual", technical_skills: ["AutoCAD", "STAAD Pro", "Revit"], study_time_preference: "Morning", certification: "AutoCAD Certified", internship_experience: "Yes - L&T", birth_place: "Kochi", hobby: "Football" },
  { student_name: "Meera Pillai", roll_number: "CS004", department: "CSE", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Artificial Intelligence", preferred_learning_style: "Group Study", technical_skills: ["Python", "PyTorch", "OpenCV"], study_time_preference: "Evening", certification: "DeepLearning.AI", internship_experience: "No", birth_place: "Trivandrum", hobby: "Yoga" },
  { student_name: "Arjun Patel", roll_number: "EC002", department: "ECE", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "VLSI Design", preferred_learning_style: "Hands-on", technical_skills: ["Verilog", "MATLAB", "Cadence"], study_time_preference: "Morning", certification: "VLSI Design NPTEL", internship_experience: "Yes - Intel", birth_place: "Ahmedabad", hobby: "Gaming" },
  { student_name: "Divya Krishnan", roll_number: "IT002", department: "IT", age: 19, year_of_study: 1, graduation_year: 2027, academic_interest: "Cloud Computing", preferred_learning_style: "Reading", technical_skills: ["AWS", "Docker", "Linux"], study_time_preference: "Afternoon", certification: "AWS Solutions Architect", internship_experience: "No", birth_place: "Bangalore", hobby: "Cooking" },
  { student_name: "Rahul Gupta", roll_number: "CS005", department: "CSE", age: 23, year_of_study: 4, graduation_year: 2024, academic_interest: "Blockchain", preferred_learning_style: "Practical", technical_skills: ["Solidity", "Ethereum", "JavaScript"], study_time_preference: "Night", certification: "Blockchain Council", internship_experience: "Yes - Accenture", birth_place: "Jaipur", hobby: "Trekking" },
  { student_name: "Pooja Desai", roll_number: "ME002", department: "MECH", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Robotics", preferred_learning_style: "Hands-on", technical_skills: ["ROS", "Python", "C++"], study_time_preference: "Morning", certification: "ROS Developer", internship_experience: "No", birth_place: "Surat", hobby: "Sketching" },
  { student_name: "Nikhil Rao", roll_number: "CV002", department: "CIVIL", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Environmental Engineering", preferred_learning_style: "Group Study", technical_skills: ["ArcGIS", "AutoCAD", "ETABS"], study_time_preference: "Evening", certification: "GIS Professional", internship_experience: "Yes - Shapoorji", birth_place: "Nagpur", hobby: "Photography" },
  { student_name: "Aisha Khan", roll_number: "CS006", department: "CSE", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Natural Language Processing", preferred_learning_style: "Visual", technical_skills: ["Python", "NLTK", "Hugging Face"], study_time_preference: "Morning", certification: "Coursera NLP", internship_experience: "No", birth_place: "Hyderabad", hobby: "Calligraphy" },
  { student_name: "Suresh Babu", roll_number: "EC003", department: "ECE", age: 22, year_of_study: 4, graduation_year: 2024, academic_interest: "Signal Processing", preferred_learning_style: "Reading", technical_skills: ["MATLAB", "Python", "DSP"], study_time_preference: "Night", certification: "DSP NPTEL", internship_experience: "Yes - Qualcomm", birth_place: "Coimbatore", hobby: "Guitar" },
  { student_name: "Lakshmi Venkat", roll_number: "IT003", department: "IT", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "DevOps", preferred_learning_style: "Practical", technical_skills: ["Jenkins", "Kubernetes", "Terraform"], study_time_preference: "Morning", certification: "Kubernetes CKA", internship_experience: "Yes - Mindtree", birth_place: "Vizag", hobby: "Badminton" },
  { student_name: "Amit Tiwari", roll_number: "CS007", department: "CSE", age: 19, year_of_study: 1, graduation_year: 2027, academic_interest: "Game Development", preferred_learning_style: "Hands-on", technical_skills: ["Unity", "C#", "Blender"], study_time_preference: "Evening", certification: "Unity Certified", internship_experience: "No", birth_place: "Varanasi", hobby: "Gaming" },
  { student_name: "Kavitha Nair", roll_number: "CV003", department: "CIVIL", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Transportation Engineering", preferred_learning_style: "Visual", technical_skills: ["VISSIM", "AutoCAD", "Civil 3D"], study_time_preference: "Afternoon", certification: "AutoCAD Civil 3D", internship_experience: "No", birth_place: "Thrissur", hobby: "Gardening" },
  { student_name: "Siddharth Roy", roll_number: "CS008", department: "CSE", age: 22, year_of_study: 4, graduation_year: 2024, academic_interest: "Computer Vision", preferred_learning_style: "Practical", technical_skills: ["OpenCV", "Python", "TensorFlow"], study_time_preference: "Night", certification: "OpenCV University", internship_experience: "Yes - Flipkart", birth_place: "Kolkata", hobby: "Football" },
  { student_name: "Nandini Sharma", roll_number: "ME003", department: "MECH", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Manufacturing Technology", preferred_learning_style: "Hands-on", technical_skills: ["CNC Programming", "SolidWorks", "Mastercam"], study_time_preference: "Morning", certification: "CNC Machining", internship_experience: "Yes - Bosch", birth_place: "Indore", hobby: "Swimming" },
  { student_name: "Tarun Kumar", roll_number: "EC004", department: "ECE", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "IoT", preferred_learning_style: "Hands-on", technical_skills: ["Raspberry Pi", "Python", "MQTT"], study_time_preference: "Evening", certification: "IoT Cisco", internship_experience: "No", birth_place: "Chandigarh", hobby: "Cycling" },
  { student_name: "Harini Subramanian", roll_number: "CS009", department: "CSE", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Full Stack Development", preferred_learning_style: "Group Study", technical_skills: ["React", "Django", "PostgreSQL"], study_time_preference: "Morning", certification: "Full Stack Meta", internship_experience: "Yes - Zoho", birth_place: "Madurai", hobby: "Cooking" },
  { student_name: "Vinay Agarwal", roll_number: "IT004", department: "IT", age: 22, year_of_study: 4, graduation_year: 2024, academic_interest: "Database Management", preferred_learning_style: "Reading", technical_skills: ["MySQL", "Oracle", "MongoDB"], study_time_preference: "Night", certification: "Oracle DBA", internship_experience: "Yes - Cognizant", birth_place: "Agra", hobby: "Stamp Collection" },
  { student_name: "Padma Lakshmi", roll_number: "CV004", department: "CIVIL", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Water Resources", preferred_learning_style: "Visual", technical_skills: ["SWMM", "HEC-RAS", "AutoCAD"], study_time_preference: "Afternoon", certification: "Water Engineering NPTEL", internship_experience: "No", birth_place: "Mysore", hobby: "Carnatic Music" },
  { student_name: "Rohit Mishra", roll_number: "CS010", department: "CSE", age: 19, year_of_study: 1, graduation_year: 2027, academic_interest: "Competitive Programming", preferred_learning_style: "Practical", technical_skills: ["C++", "Java", "Algorithms"], study_time_preference: "Night", certification: "Codeforces Expert", internship_experience: "No", birth_place: "Patna", hobby: "Chess" },
  { student_name: "Deepa Menon", roll_number: "ME004", department: "MECH", age: 22, year_of_study: 4, graduation_year: 2024, academic_interest: "Fluid Mechanics", preferred_learning_style: "Hands-on", technical_skills: ["ANSYS Fluent", "CFD", "MATLAB"], study_time_preference: "Morning", certification: "CFD ANSYS", internship_experience: "Yes - DRDO", birth_place: "Palakkad", hobby: "Hiking" },
  { student_name: "Abhishek Joshi", roll_number: "EC005", department: "ECE", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Communication Systems", preferred_learning_style: "Group Study", technical_skills: ["GNU Radio", "MATLAB", "Python"], study_time_preference: "Evening", certification: "SDR Course", internship_experience: "Yes - BSNL", birth_place: "Nashik", hobby: "Reading" },
  { student_name: "Ritu Saxena", roll_number: "CS011", department: "CSE", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "UI/UX Design", preferred_learning_style: "Visual", technical_skills: ["Figma", "Adobe XD", "CSS"], study_time_preference: "Morning", certification: "Google UX Design", internship_experience: "No", birth_place: "Bhopal", hobby: "Sketching" },
  { student_name: "Manoj Pillai", roll_number: "IT005", department: "IT", age: 23, year_of_study: 4, graduation_year: 2024, academic_interest: "Software Testing", preferred_learning_style: "Practical", technical_skills: ["Selenium", "JIRA", "Postman"], study_time_preference: "Afternoon", certification: "ISTQB Certified", internship_experience: "Yes - Mphasis", birth_place: "Kottayam", hobby: "Cricket" },
  { student_name: "Bhavana Reddy", roll_number: "CS012", department: "CSE", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Cloud Architecture", preferred_learning_style: "Reading", technical_skills: ["Azure", "Python", "Terraform"], study_time_preference: "Night", certification: "Azure Administrator", internship_experience: "Yes - Microsoft", birth_place: "Warangal", hobby: "Yoga" },
  { student_name: "Sachin Naidu", roll_number: "CV005", department: "CIVIL", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Geotechnical Engineering", preferred_learning_style: "Hands-on", technical_skills: ["PLAXIS", "AutoCAD", "GEO5"], study_time_preference: "Morning", certification: "Geotechnical NPTEL", internship_experience: "No", birth_place: "Vijayawada", hobby: "Volleyball" },
  { student_name: "Swathi Krishnamurthy", roll_number: "EC006", department: "ECE", age: 19, year_of_study: 1, graduation_year: 2027, academic_interest: "Power Electronics", preferred_learning_style: "Visual", technical_skills: ["SIMULINK", "MATLAB", "PSpice"], study_time_preference: "Evening", certification: "Power Electronics NPTEL", internship_experience: "No", birth_place: "Coimbatore", hobby: "Painting" },
  { student_name: "Arun Balaji", roll_number: "ME005", department: "MECH", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Automobile Engineering", preferred_learning_style: "Practical", technical_skills: ["CATIA", "Adams", "MATLAB"], study_time_preference: "Afternoon", certification: "CATIA Expert", internship_experience: "Yes - Tata Motors", birth_place: "Salem", hobby: "Motor Racing" },
  { student_name: "Ishita Chakraborty", roll_number: "CS013", department: "CSE", age: 22, year_of_study: 4, graduation_year: 2024, academic_interest: "Quantum Computing", preferred_learning_style: "Group Study", technical_skills: ["Qiskit", "Python", "Linear Algebra"], study_time_preference: "Morning", certification: "IBM Quantum", internship_experience: "Yes - IBM", birth_place: "Kolkata", hobby: "Classical Dance" },
  { student_name: "Naveen Kumar", roll_number: "IT006", department: "IT", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Network Security", preferred_learning_style: "Hands-on", technical_skills: ["Cisco Packet Tracer", "Nmap", "Python"], study_time_preference: "Night", certification: "CCNA", internship_experience: "No", birth_place: "Coimbatore", hobby: "Table Tennis" },
  { student_name: "Preeti Jain", roll_number: "CS014", department: "CSE", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Android Development", preferred_learning_style: "Practical", technical_skills: ["Kotlin", "Android Studio", "Firebase"], study_time_preference: "Evening", certification: "Google Android Dev", internship_experience: "No", birth_place: "Jodhpur", hobby: "Origami" },
  { student_name: "Yash Doshi", roll_number: "ME006", department: "MECH", age: 22, year_of_study: 4, graduation_year: 2024, academic_interest: "Renewable Energy", preferred_learning_style: "Visual", technical_skills: ["HOMER", "PVsyst", "MATLAB"], study_time_preference: "Morning", certification: "Solar Energy NPTEL", internship_experience: "Yes - Suzlon", birth_place: "Rajkot", hobby: "Astronomy" },
  { student_name: "Gayathri Anand", roll_number: "EC007", department: "ECE", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Microwave Engineering", preferred_learning_style: "Reading", technical_skills: ["CST Studio", "HFSS", "MATLAB"], study_time_preference: "Morning", certification: "HFSS Ansys", internship_experience: "Yes - ISRO", birth_place: "Tiruchirappalli", hobby: "Reading" },
  { student_name: "Kunal Bhat", roll_number: "CS015", department: "CSE", age: 19, year_of_study: 1, graduation_year: 2027, academic_interest: "AR/VR Development", preferred_learning_style: "Hands-on", technical_skills: ["Unity", "ARKit", "C#"], study_time_preference: "Night", certification: "Unity AR/VR", internship_experience: "No", birth_place: "Mangalore", hobby: "Gaming" },
  { student_name: "Anusha Rao", roll_number: "IT007", department: "IT", age: 22, year_of_study: 4, graduation_year: 2024, academic_interest: "Business Intelligence", preferred_learning_style: "Visual", technical_skills: ["Power BI", "Tableau", "SQL"], study_time_preference: "Afternoon", certification: "Power BI PL-300", internship_experience: "Yes - Deloitte", birth_place: "Rajahmundry", hobby: "Photography" },
  { student_name: "Harsh Pandey", roll_number: "CV006", department: "CIVIL", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Urban Planning", preferred_learning_style: "Group Study", technical_skills: ["ArcGIS", "SketchUp", "AutoCAD"], study_time_preference: "Morning", certification: "Urban Design Coursera", internship_experience: "No", birth_place: "Allahabad", hobby: "Sketching" },
  { student_name: "Shruti Kapoor", roll_number: "CS016", department: "CSE", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Data Engineering", preferred_learning_style: "Practical", technical_skills: ["Apache Spark", "Kafka", "Scala"], study_time_preference: "Night", certification: "Databricks Associate", internship_experience: "Yes - Amazon", birth_place: "Gurgaon", hobby: "Badminton" },
  { student_name: "Dinesh Selvam", roll_number: "ME007", department: "MECH", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "3D Printing", preferred_learning_style: "Hands-on", technical_skills: ["Fusion 360", "Cura", "SolidWorks"], study_time_preference: "Afternoon", certification: "Fusion 360 Autodesk", internship_experience: "No", birth_place: "Madurai", hobby: "Cycling" },
  { student_name: "Poornima Hebbar", roll_number: "EC008", department: "ECE", age: 22, year_of_study: 4, graduation_year: 2024, academic_interest: "Biomedical Electronics", preferred_learning_style: "Visual", technical_skills: ["LabVIEW", "MATLAB", "Python"], study_time_preference: "Morning", certification: "Biomedical NPTEL", internship_experience: "Yes - Philips Healthcare", birth_place: "Hubli", hobby: "Music" },
  { student_name: "Varun Shetty", roll_number: "CS017", department: "CSE", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Microservices Architecture", preferred_learning_style: "Hands-on", technical_skills: ["Spring Boot", "Docker", "Java"], study_time_preference: "Evening", certification: "Spring Professional", internship_experience: "No", birth_place: "Udupi", hobby: "Football" },
  { student_name: "Chitra Gopal", roll_number: "IT008", department: "IT", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "IT Governance", preferred_learning_style: "Reading", technical_skills: ["COBIT", "ITIL", "ISO 27001"], study_time_preference: "Morning", certification: "ITIL 4 Foundation", internship_experience: "Yes - Capgemini", birth_place: "Pondicherry", hobby: "Volunteering" },
  { student_name: "Rajesh Nambiar", roll_number: "CV007", department: "CIVIL", age: 23, year_of_study: 4, graduation_year: 2024, academic_interest: "Construction Management", preferred_learning_style: "Practical", technical_skills: ["Primavera", "MS Project", "AutoCAD"], study_time_preference: "Afternoon", certification: "PMP Certified", internship_experience: "Yes - NCC Limited", birth_place: "Kozhikode", hobby: "Cricket" },
  { student_name: "Snehal Patil", roll_number: "CS018", department: "CSE", age: 19, year_of_study: 1, graduation_year: 2027, academic_interest: "Ethical Hacking", preferred_learning_style: "Practical", technical_skills: ["Metasploit", "Burp Suite", "Linux"], study_time_preference: "Night", certification: "CompTIA Security+", internship_experience: "No", birth_place: "Kolhapur", hobby: "CTF Competitions" },
  { student_name: "Balaji Sundaram", roll_number: "ME008", department: "MECH", age: 21, year_of_study: 3, graduation_year: 2025, academic_interest: "Heat Transfer", preferred_learning_style: "Group Study", technical_skills: ["ANSYS Thermal", "MATLAB", "AutoCAD"], study_time_preference: "Morning", certification: "Thermal ANSYS", internship_experience: "Yes - GE Power", birth_place: "Thanjavur", hobby: "Cooking" },
  { student_name: "Preethi Balakrishnan", roll_number: "EC009", department: "ECE", age: 20, year_of_study: 2, graduation_year: 2026, academic_interest: "Wireless Communication", preferred_learning_style: "Visual", technical_skills: ["5G NR", "MATLAB", "Python"], study_time_preference: "Evening", certification: "5G Technology Coursera", internship_experience: "No", birth_place: "Chennai", hobby: "Carnatic Music" }
];

// ============================================================
// STEP 2: THE SYSTEM PROMPT — This is the "instruction manual" for Claude.
// It tells Claude: be strict, use only the dataset, return only values.
// ============================================================
const SYSTEM_PROMPT = `You are a deterministic Student Information Retrieval System.
You are provided with a student dataset in structured JSON format below.
The dataset is the ONLY source of truth.

STUDENT DATASET:
${JSON.stringify(STUDENT_DATASET, null, 2)}

PRIMARY OBJECTIVE:
1. Identify a student using exact student_name OR exact roll_number (or both).
2. Identify the specific field(s) requested by the user.
3. Return ONLY the value of the requested field.

STRICT RULES:
- Do NOT generate new information.
- Do NOT assume or infer missing values.
- Do NOT add explanations, labels, or formatting.
- Perform exact matching for student_name and roll_number.
- roll_number is case-sensitive.

RESPONSE FORMAT:
- If valid student and valid field: Return ONLY the exact stored value.
- If multiple fields: Return values separated by comma only.
- If student not found: Return exactly → Student record not found.
- If field not found: Return exactly → Requested information is not available.

Examples:
User: What is Aarav Sharma's hobby? → Chess
User: Birth place of CS001 → Mumbai
User: Age and graduation year of CS002 → 21, 2025
User: CGPA of CS001 → Requested information is not available.
User: Hobby of CS999 → Student record not found.`;

// ============================================================
// STEP 3: THE UI — React chat interface where users ask questions.
// ============================================================
export default function StudentLLMApp() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sampleQueries = [
    "What is Aarav Sharma's hobby?",
    "Birth place of CS001",
    "Department and age of Priya Reddy",
    "Does CS003 have internship experience?",
    "Technical skills of Rohan Verma",
    "Graduation year of CS010",
  ];

  async function askQuestion(question) {
    if (!question.trim()) return;

    const userMsg = { role: "user", text: question };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      // STEP 4: API CALL — Send system prompt + user question to Claude
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: question }],
        }),
      });

      const data = await response.json();
      const answer = data.content?.[0]?.text || "Error getting response.";
      setMessages((prev) => [...prev, { role: "assistant", text: answer }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "assistant", text: "Error: " + err.message }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ fontFamily: "'Georgia', serif", minHeight: "100vh", background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", padding: "24px 16px" }}>
      
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 40, marginBottom: 8 }}>🎓</div>
        <h1 style={{ fontSize: 26, fontWeight: "bold", letterSpacing: 1, margin: 0, background: "linear-gradient(90deg, #a78bfa, #60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Student Info Retrieval System</h1>
        <p style={{ color: "#94a3b8", fontSize: 14, marginTop: 6 }}>Powered by Claude AI · 50 Students · Ask anything about the dataset</p>
      </div>

      {/* How it works banner */}
      <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(167,139,250,0.3)", borderRadius: 12, padding: "12px 20px", maxWidth: 680, width: "100%", marginBottom: 20, fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>
        <strong style={{ color: "#a78bfa" }}>💡 How this works:</strong> Your question → Claude reads all 50 student records → Returns only the exact data value. No hallucination. Dataset is the only truth.
      </div>

      {/* Sample Queries */}
      <div style={{ maxWidth: 680, width: "100%", marginBottom: 20 }}>
        <p style={{ color: "#94a3b8", fontSize: 12, marginBottom: 8 }}>TRY THESE QUERIES:</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {sampleQueries.map((q, i) => (
            <button key={i} onClick={() => askQuestion(q)} style={{ background: "rgba(96,165,250,0.1)", border: "1px solid rgba(96,165,250,0.3)", borderRadius: 20, padding: "4px 12px", color: "#60a5fa", fontSize: 12, cursor: "pointer", transition: "all 0.2s" }}
              onMouseOver={e => e.target.style.background = "rgba(96,165,250,0.2)"}
              onMouseOut={e => e.target.style.background = "rgba(96,165,250,0.1)"}>
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Window */}
      <div style={{ maxWidth: 680, width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: 20, minHeight: 300, maxHeight: 420, overflowY: "auto", marginBottom: 16 }}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", color: "#475569", marginTop: 80 }}>
            <div style={{ fontSize: 32 }}>🔍</div>
            <p style={{ marginTop: 8 }}>Ask a question about any student...</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} style={{ marginBottom: 16, display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "80%", padding: "10px 16px", borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
              background: msg.role === "user" ? "linear-gradient(135deg, #7c3aed, #4f46e5)" : "rgba(255,255,255,0.08)",
              border: msg.role === "assistant" ? "1px solid rgba(255,255,255,0.1)" : "none",
              fontSize: 14, lineHeight: 1.5, color: "#f1f5f9"
            }}>
              {msg.role === "assistant" && <div style={{ fontSize: 11, color: "#a78bfa", marginBottom: 4 }}>🤖 CLAUDE</div>}
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", justifyContent: "flex-start" }}>
            <div style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "16px 16px 16px 4px", padding: "10px 16px", fontSize: 14, color: "#94a3b8" }}>
              ⏳ Searching dataset...
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ maxWidth: 680, width: "100%", display: "flex", gap: 10 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && askQuestion(input)}
          placeholder="e.g. What is Sneha Iyer's certification? or hobby of CS005"
          style={{ flex: 1, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 12, padding: "12px 16px", color: "#f1f5f9", fontSize: 14, outline: "none" }}
        />
        <button
          onClick={() => askQuestion(input)}
          disabled={loading || !input.trim()}
          style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)", border: "none", borderRadius: 12, padding: "12px 20px", color: "#fff", fontSize: 14, fontWeight: "bold", cursor: "pointer", opacity: loading || !input.trim() ? 0.5 : 1 }}>
          Ask →
        </button>
      </div>

      <p style={{ color: "#334155", fontSize: 11, marginTop: 20 }}>Dataset: 50 Indian Engineering Students · Departments: CSE, ECE, MECH, CIVIL, IT</p>
    </div>
  );
}
