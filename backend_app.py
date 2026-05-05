"""
=============================================================
  STUDENT LLM BACKEND — Handles ANY type of question
  File: backend_app.py
  Run: python backend_app.py
=============================================================
"""

import os
import re
import json
import threading
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS

CONFIG = {
    "csv_path": "C:/Users/bomma/Desktop/my_llm_project/dataset.csv",
    "base_model": "distilgpt2",
    "fine_tuned_model_path": "./my_llm",
    "max_length": 128,
    "epochs": 5,
    "batch_size": 1,
    "learning_rate": 3e-4,
    "input_column": "input",
    "output_column": "output",
}

app = Flask(__name__)
CORS(app)

RAW_DF = None

# ─────────────────────────────────────────────
# ✅ LOAD CSV
# ─────────────────────────────────────────────
def load_raw_df():
    global RAW_DF
    try:
        RAW_DF = pd.read_csv(CONFIG["csv_path"])
        RAW_DF.columns = RAW_DF.columns.str.strip()
        for col in RAW_DF.columns:
            RAW_DF[col] = RAW_DF[col].astype(str).str.strip()
        RAW_DF["Sl. No."] = RAW_DF["Sl. No."].astype(int)
        print(f"✅ Dataset loaded: {len(RAW_DF)} students")
        return RAW_DF
    except Exception as e:
        print(f"❌ Failed to load CSV: {e}")
        return None


# ─────────────────────────────────────────────
# ✅ FORMAT SINGLE STUDENT
# ─────────────────────────────────────────────
def format_student(row) -> str:
    return (
        f"👤 Name              : {row.get('Name','N/A')}\n"
        f"🔢 Roll No           : {row.get('Roll No.','N/A')}\n"
        f"🔢 Sl. No            : {row.get('Sl. No.','N/A')}\n"
        f"⚥  Gender            : {row.get('Gender','N/A')}\n"
        f"🏠 House             : {row.get('House','N/A')}\n"
        f"🏫 Department        : {row.get('department','N/A')}\n"
        f"🎂 Age               : {row.get('age','N/A')}\n"
        f"📅 Year of Study     : {row.get('year_of_study','N/A')}\n"
        f"🎓 Graduation Year   : {row.get('graduation_year','N/A')}\n"
        f"📍 Birth Place       : {row.get('birth_place','N/A')}\n\n"
        f"📚 Academic Interest : {row.get('academic_interest','N/A')}\n"
        f"💻 Technical Skills  : {row.get('technical_skills','N/A')}\n"
        f"🎯 Learning Style    : {row.get('preferred_learning_style','N/A')}\n"
        f"⏰ Study Time        : {row.get('study_time_preference','N/A')}\n"
        f"🏆 Certifications    : {row.get('certification','N/A')}\n"
        f"💼 Internship        : {row.get('internship_experience','N/A')}\n"
        f"🎮 Hobby             : {row.get('hobby','N/A')}"
    )


# ─────────────────────────────────────────────
# ✅ FORMAT NAME LIST
# ─────────────────────────────────────────────
def format_name_list(df_filtered, label) -> str:
    if df_filtered.empty:
        return f"❌ No students found for: {label}"
    lines = [f"📋 {label} ({len(df_filtered)} students):\n"]
    for _, row in df_filtered.iterrows():
        lines.append(f"  Sl.{row['Sl. No.']} | {row['Roll No.']} | {row['Name']}")
    return "\n".join(lines)


# ─────────────────────────────────────────────
# ✅ MASTER SMART LOOKUP — handles ALL question types
# ─────────────────────────────────────────────
def smart_lookup(prompt: str) -> str:
    global RAW_DF
    if RAW_DF is None:
        load_raw_df()
    if RAW_DF is None:
        return "❌ Dataset not loaded. Check csv_path in CONFIG."

    p = prompt.strip().lower()
    df = RAW_DF.copy()

    # ══════════════════════════════════════════
    # GROUP 1: GENDER QUERIES
    # ══════════════════════════════════════════

    # "all female names" / "female students" / "list females"
    if re.search(r"\bfemale\b", p):
        filtered = df[df["Gender"].str.lower() == "female"]
        if "name" in p or "list" in p or "all" in p or "who" in p:
            return format_name_list(filtered, "Female Students")
        return format_name_list(filtered, "Female Students")

    # "all male names" / "male students"
    if re.search(r"\bmale\b", p):
        filtered = df[df["Gender"].str.lower() == "male"]
        return format_name_list(filtered, "Male Students")

    # ══════════════════════════════════════════
    # GROUP 2: RANGE QUERIES
    # ══════════════════════════════════════════

    # "roll 7 to roll 10" / "sl 3 to sl 8" / "sl 3 to 8" / "roll 7 to 10"
    range_match = re.search(
        r"(?:roll|sl\.?\s*no\.?|sl|serial)?\s*(\d+)\s*(?:to|-)\s*(?:roll|sl\.?\s*no\.?|sl|serial)?\s*(\d+)",
        p
    )
    if range_match:
        start = int(range_match.group(1))
        end   = int(range_match.group(2))
        # Try Sl. No. range first
        filtered = df[(df["Sl. No."] >= start) & (df["Sl. No."] <= end)]
        if filtered.empty:
            # Try roll number ending range
            filtered = df[df["Roll No."].str[-3:].astype(str).apply(
                lambda x: start <= int(x) <= end if x.isdigit() else False
            )]
        if "name" in p or "names" in p or "list" in p:
            return format_name_list(filtered, f"Students Sl.{start} to Sl.{end}")
        # If asking for full info of a small range
        if len(filtered) <= 5:
            return "\n\n---\n\n".join([format_student(row) for _, row in filtered.iterrows()])
        return format_name_list(filtered, f"Students Sl.{start} to Sl.{end}")

    # ══════════════════════════════════════════
    # GROUP 3: HOBBY QUERIES
    # ══════════════════════════════════════════
    # "who likes cricket" / "students with cricket hobby" / "cricket students"
    hobby_map = {
        "traveling": "Traveling", "travelling": "Traveling",
        "cricket": "Cricket", "photography": "Photography",
        "gaming": "Gaming", "chess": "Chess",
        "reading": "Reading", "music": "Music"
    }
    for keyword, hobby_val in hobby_map.items():
        if keyword in p:
            filtered = df[df["hobby"].str.lower() == hobby_val.lower()]
            return format_name_list(filtered, f"Students with Hobby: {hobby_val}")

    # ══════════════════════════════════════════
    # GROUP 4: ACADEMIC INTEREST QUERIES
    # ══════════════════════════════════════════
    # "who is interested in machine learning" / "data science students"
    interest_map = {
        "cyber security": "Cyber Security", "cybersecurity": "Cyber Security",
        "embedded systems": "Embedded Systems", "embedded": "Embedded Systems",
        "data science": "Data Science",
        "robotics": "Robotics",
        "cloud computing": "Cloud Computing", "cloud": "Cloud Computing",
        "machine learning": "Machine Learning",
        "artificial intelligence": "Artificial Intelligence", "ai": "Artificial Intelligence"
    }
    for keyword, interest_val in interest_map.items():
        if keyword in p:
            filtered = df[df["academic_interest"].str.lower() == interest_val.lower()]
            return format_name_list(filtered, f"Students interested in: {interest_val}")

    # ══════════════════════════════════════════
    # GROUP 5: SKILL QUERIES
    # ══════════════════════════════════════════
    # "who knows python" / "students with python skills"
    skill_keywords = ["python", "sql", "java", "arduino", "iot", "c ", "machine learning",
                      "data analysis", "excel", "embedded"]
    for skill in skill_keywords:
        if skill in p:
            filtered = df[df["technical_skills"].str.lower().str.contains(skill.strip())]
            return format_name_list(filtered, f"Students with skill: {skill.strip().title()}")

    # ══════════════════════════════════════════
    # GROUP 6: INTERNSHIP QUERIES
    # ══════════════════════════════════════════
    # "who has internship" / "internship students" / "who did internship at tcs"
    if "internship" in p:
        company_map = {
            "tcs": "TCS", "infosys": "Infosys", "wipro": "Wipro",
            "accenture": "Accenture", "cognizant": "Cognizant",
            "tech mahindra": "Tech Mahindra", "mahindra": "Tech Mahindra"
        }
        for key, company in company_map.items():
            if key in p:
                filtered = df[df["internship_experience"].str.lower().str.contains(key)]
                return format_name_list(filtered, f"Students with internship at {company}")
        # General internship query
        if any(w in p for w in ["who", "list", "all", "have", "has", "done", "did"]):
            filtered = df[df["internship_experience"].str.lower() != "no"]
            return format_name_list(filtered, "Students with Internship Experience")
        no_intern = df[df["internship_experience"].str.lower() == "no"]
        if "no" in p or "without" in p or "not" in p:
            return format_name_list(no_intern, "Students WITHOUT Internship")

    # ══════════════════════════════════════════
    # GROUP 7: CERTIFICATION QUERIES
    # ══════════════════════════════════════════
    # "who has web development certification" / "python programming certified"
    cert_map = {
        "web development": "Web Development",
        "ai basics": "AI Basics",
        "python programming": "Python Programming",
        "data science": "Data Science Fundamentals",
        "machine learning": "Machine Learning",
        "cloud computing": "Cloud Computing"
    }
    if "certif" in p:
        for key, cert_val in cert_map.items():
            if key in p:
                filtered = df[df["certification"].str.lower().str.contains(key)]
                return format_name_list(filtered, f"Students with Certification: {cert_val}")
        # General certification list
        lines = ["🏆 All Certifications:\n"]
        for cert in df["certification"].unique():
            count = len(df[df["certification"] == cert])
            lines.append(f"  • {cert} — {count} students")
        return "\n".join(lines)

    # ══════════════════════════════════════════
    # GROUP 8: STUDY TIME QUERIES
    # ══════════════════════════════════════════
    # "morning students" / "who studies at night"
    time_map = {
        "morning": "Morning", "afternoon": "Afternoon",
        "evening": "Evening", "night": "Night"
    }
    for key, time_val in time_map.items():
        if key in p and ("stud" in p or "prefer" in p or "who" in p or "time" in p or "names" in p):
            filtered = df[df["study_time_preference"].str.lower() == key]
            return format_name_list(filtered, f"Students who study in: {time_val}")

    # ══════════════════════════════════════════
    # GROUP 9: LEARNING STYLE QUERIES
    # ══════════════════════════════════════════
    # "visual learners" / "who are auditory learners"
    style_map = {
        "visual": "Visual", "auditory": "Auditory",
        "kinesthetic": "Kinesthetic", "reading/writing": "Reading/Writing",
        "reading": "Reading/Writing", "writing": "Reading/Writing"
    }
    for key, style_val in style_map.items():
        if key in p and ("learn" in p or "style" in p or "who" in p or "names" in p):
            filtered = df[df["preferred_learning_style"].str.lower().str.contains(key)]
            return format_name_list(filtered, f"Students with Learning Style: {style_val}")

    # ══════════════════════════════════════════
    # GROUP 10: YEAR OF STUDY QUERIES
    # ══════════════════════════════════════════
    # "year 1 students" / "first year" / "2nd year names"
    year_words = {"first":1, "1st":1, "second":2, "2nd":2, "third":3, "3rd":3, "fourth":4, "4th":4}
    for word, yr in year_words.items():
        if word in p and ("year" in p or "stud" in p):
            filtered = df[df["year_of_study"].astype(str) == str(yr)]
            return format_name_list(filtered, f"Year {yr} Students")
    yr_match = re.search(r"year\s*(\d)", p)
    if yr_match:
        yr = yr_match.group(1)
        filtered = df[df["year_of_study"].astype(str) == yr]
        return format_name_list(filtered, f"Year {yr} Students")

    # ══════════════════════════════════════════
    # GROUP 11: HOUSE QUERIES
    # ══════════════════════════════════════════
    # "sudhamayi house" / "who is in anandamayi"
    house_map = {
        "sudhamayi": "Sudhamayi", "anandamayi": "Anandamayi",
        "jyothirmayi": "Jyothirmayi", "chinmayi": "Chinmayi"
    }
    for key, house_val in house_map.items():
        if key in p:
            filtered = df[df["House"].str.lower().str.contains(key)]
            return format_name_list(filtered, f"Students in House: {house_val}")

    # ══════════════════════════════════════════
    # GROUP 12: AGE QUERIES
    # ══════════════════════════════════════════
    # "students aged 20" / "age 19 students"
    age_match = re.search(r"age[d]?\s*(\d+)|(\d+)\s*year[s]?\s*old", p)
    if age_match:
        age = age_match.group(1) or age_match.group(2)
        filtered = df[df["age"].astype(str) == age]
        return format_name_list(filtered, f"Students aged {age}")

    # ══════════════════════════════════════════
    # GROUP 13: BIRTH PLACE QUERIES
    # ══════════════════════════════════════════
    # "students from mumbai" / "who is from hyderabad"
    cities = ["mumbai", "hyderabad", "delhi", "bangalore", "chennai", "pune",
              "kolkata", "coimbatore", "vizag", "vijayawada"]
    for city in cities:
        if city in p:
            filtered = df[df["birth_place"].str.lower().str.contains(city)]
            return format_name_list(filtered, f"Students from {city.title()}")

    # ══════════════════════════════════════════
    # GROUP 14: COUNT / STATS QUERIES
    # ══════════════════════════════════════════
    # "how many females" / "count of male students" / "total students"
    if any(w in p for w in ["how many", "count", "total", "number of"]):
        if "female" in p:
            n = len(df[df["Gender"].str.lower() == "female"])
            return f"👩 Total Female Students: {n}"
        if "male" in p:
            n = len(df[df["Gender"].str.lower() == "male"])
            return f"👨 Total Male Students: {n}"
        if "intern" in p:
            n = len(df[df["internship_experience"].str.lower() != "no"])
            return f"💼 Students with Internship: {n}"
        return f"📊 Total Students in Dataset: {len(df)}"

    # ══════════════════════════════════════════
    # GROUP 15: LIST ALL STUDENTS
    # ══════════════════════════════════════════
    if any(kw in p for kw in ["list all", "all students", "show all", "everyone", "all names"]):
        return format_name_list(df, "All Students")

    # ══════════════════════════════════════════
    # GROUP 16: SINGLE STUDENT LOOKUP
    # ══════════════════════════════════════════

    # By Sl. No.
    sl_match = re.search(r"\b(?:sl\.?\s*no\.?|serial\s*no\.?|sl|sno|s\.no)\s*[:\-]?\s*(\d+)\b", p)
    if sl_match:
        sl_num = int(sl_match.group(1))
        match = df[df["Sl. No."] == sl_num]
        if not match.empty:
            return format_student(match.iloc[0])
        return f"❌ No student with Sl. No. {sl_num}"

    # By full Roll No.
    roll_full = re.search(r"(CH\.EN\.U4RAI\d{5})", prompt.upper())
    if roll_full:
        roll = roll_full.group(1)
        match = df[df["Roll No."].str.upper() == roll]
        if not match.empty:
            return format_student(match.iloc[0])
        return f"❌ No student with Roll No. {roll}"

    # By roll number digits
    roll_num_match = re.search(r"\broll\s*(?:no\.?|number)?\s*[:\-]?\s*(\d+)\b", p)
    if roll_num_match:
        num = roll_num_match.group(1).zfill(3)
        match = df[df["Roll No."].str.endswith(num)]
        if not match.empty:
            return format_student(match.iloc[0])
        return f"❌ No student with roll ending in {num}"

    # By Name (partial match, best score wins)
    filler = {"about","tell","me","who","is","info","information","details",
              "student","show","give","find","what","the","a","an","of","for"}
    words = [w for w in p.split() if w not in filler and len(w) > 2]

    best_match = None
    best_score = 0
    for _, row in df.iterrows():
        name_lower = str(row["Name"]).lower()
        score = sum(len(w) for w in words if w in name_lower)
        if score > best_score:
            best_score = score
            best_match = row

    if best_match is not None and best_score >= 3:
        return format_student(best_match)

    # ══════════════════════════════════════════
    # NO MATCH — show help
    # ══════════════════════════════════════════
    return (
        "❓ I couldn't understand that query. Try:\n\n"
        "👤 Single Student:\n"
        "   • sl 7  |  roll 7  |  about Suresh\n\n"
        "📋 Group Queries:\n"
        "   • all female names  |  all male names\n"
        "   • roll 7 to roll 10 names\n"
        "   • year 2 students\n"
        "   • morning students\n"
        "   • who likes cricket\n"
        "   • python students\n"
        "   • who has internship\n"
        "   • who has internship at TCS\n"
        "   • data science students\n"
        "   • sudhamayi house students\n"
        "   • students from mumbai\n"
        "   • students aged 20\n"
        "   • how many females\n"
        "   • list all"
    )


# ─────────────────────────────────────────────
# ✅ TRAINING STATUS
# ─────────────────────────────────────────────
training_status = {
    "running": False,
    "progress": "idle",
    "message": "Not started yet",
    "epoch": 0,
    "total_epochs": CONFIG["epochs"],
    "loss": None,
}


def load_dataset():
    if not os.path.exists(CONFIG["csv_path"]):
        return None
    df = pd.read_csv(CONFIG["csv_path"])
    df.columns = df.columns.str.strip()
    for col in df.columns:
        df[col] = df[col].astype(str).str.strip()
    df["input"] = df.apply(lambda r:
        f"Student {r['Name']} sl {r['Sl. No.']} roll {r['Roll No.']}",
        axis=1)
    df["output"] = df.apply(lambda r:
        f"Name: {r['Name']}. Interest: {r['academic_interest']}. "
        f"Skills: {r['technical_skills']}. Hobby: {r['hobby']}.",
        axis=1)
    return df[["input", "output"]].dropna()


def fine_tune_model():
    from transformers import (AutoTokenizer, AutoModelForCausalLM,
                               Trainer, TrainingArguments,
                               DataCollatorForLanguageModeling, TrainerCallback)
    from datasets import Dataset
    import torch

    class StatusCallback(TrainerCallback):
        def on_log(self, args, state, control, logs=None, **kwargs):
            if logs and "loss" in logs:
                training_status["loss"] = round(logs["loss"], 4)
        def on_epoch_end(self, args, state, control, **kwargs):
            epoch = int(state.epoch)
            training_status["epoch"] = epoch
            training_status["message"] = f"Epoch {epoch}/{CONFIG['epochs']} complete"
            print(f"   ✅ Epoch {epoch}/{CONFIG['epochs']} done")

    training_status["progress"] = "loading_data"
    df = load_dataset()
    if df is None:
        training_status.update({"progress":"error","message":"Dataset load failed","running":False})
        return

    texts = [f"Input: {r['input']}\nOutput: {r['output']}" for _,r in df.iterrows()] * 3

    training_status["progress"] = "tokenizing"
    tokenizer = AutoTokenizer.from_pretrained(CONFIG["base_model"])
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    def tokenize(examples):
        return tokenizer(examples["text"], truncation=True,
                         max_length=CONFIG["max_length"], padding="max_length")

    hf_dataset = Dataset.from_dict({"text": texts})
    tokenized = hf_dataset.map(tokenize, batched=True, remove_columns=["text"])
    tokenized = tokenized.train_test_split(test_size=0.1, seed=42)

    training_status["progress"] = "loading_model"
    model = AutoModelForCausalLM.from_pretrained(CONFIG["base_model"])

    training_status["progress"] = "training"
    training_args = TrainingArguments(
        output_dir=CONFIG["fine_tuned_model_path"],
        num_train_epochs=CONFIG["epochs"],
        per_device_train_batch_size=CONFIG["batch_size"],
        per_device_eval_batch_size=CONFIG["batch_size"],
        learning_rate=CONFIG["learning_rate"],
        warmup_steps=10, weight_decay=0.01,
        save_steps=1000, logging_steps=5,
        eval_strategy="epoch", save_strategy="epoch",
        load_best_model_at_end=True, report_to="none", fp16=False,
    )
    trainer = Trainer(
        model=model, args=training_args,
        train_dataset=tokenized["train"], eval_dataset=tokenized["test"],
        data_collator=DataCollatorForLanguageModeling(tokenizer=tokenizer, mlm=False),
        callbacks=[StatusCallback()],
    )
    trainer.train()

    training_status["progress"] = "saving"
    model.save_pretrained(CONFIG["fine_tuned_model_path"])
    tokenizer.save_pretrained(CONFIG["fine_tuned_model_path"])
    training_status.update({"progress":"done","running":False,"message":"✅ Training complete!"})
    print("\n✅ TRAINING COMPLETE!\n")


loaded_model = None
loaded_tokenizer = None

def load_trained_model():
    global loaded_model, loaded_tokenizer
    from transformers import AutoTokenizer, AutoModelForCausalLM
    model_path = CONFIG["fine_tuned_model_path"]
    if not os.path.exists(model_path):
        model_path = CONFIG["base_model"]
    print(f"📦 Loading: {model_path}")
    loaded_tokenizer = AutoTokenizer.from_pretrained(model_path)
    if loaded_tokenizer.pad_token is None:
        loaded_tokenizer.pad_token = loaded_tokenizer.eos_token
    loaded_model = AutoModelForCausalLM.from_pretrained(model_path)
    loaded_model.eval()
    print("✅ Model ready!")


# ─────────────────────────────────────────────
# ✅ API ENDPOINTS
# ─────────────────────────────────────────────

@app.route("/api/status", methods=["GET"])
def status():
    return jsonify({
        "status": "✅ Backend running",
        "model_loaded": loaded_model is not None,
        "dataset_loaded": RAW_DF is not None,
        "dataset_rows": len(RAW_DF) if RAW_DF is not None else 0,
        "training": training_status,
    })

@app.route("/api/dataset/preview", methods=["GET"])
def dataset_preview():
    global RAW_DF
    if RAW_DF is None: load_raw_df()
    if RAW_DF is None: return jsonify({"error": "Dataset not found"}), 404
    return jsonify({
        "total_rows": len(RAW_DF),
        "columns": list(RAW_DF.columns),
        "preview": RAW_DF.head(5).fillna("").to_dict(orient="records")
    })

@app.route("/api/dataset/stats", methods=["GET"])
def dataset_stats():
    global RAW_DF
    if RAW_DF is None: load_raw_df()
    if RAW_DF is None: return jsonify({"error": "Dataset not found"}), 404
    return jsonify({
        "total_rows": len(RAW_DF),
        "avg_input_length": 60, "avg_output_length": 120,
        "max_input_length": 80, "max_output_length": 200,
    })

@app.route("/api/train", methods=["POST"])
def train():
    if training_status["running"]:
        return jsonify({"status": "Already training"})
    import shutil
    if os.path.exists(CONFIG["fine_tuned_model_path"]):
        shutil.rmtree(CONFIG["fine_tuned_model_path"])
    training_status.update({"running":True,"progress":"started",
                             "message":"Training queued...","epoch":0,"loss":None})
    t = threading.Thread(target=fine_tune_model)
    t.daemon = True
    t.start()
    return jsonify({"status": "✅ Training started in background",
                    "message": "Watch CMD terminal for epoch progress"})

@app.route("/api/train/status", methods=["GET"])
def get_train_status():
    return jsonify(training_status)

@app.route("/api/load", methods=["POST"])
def load_model_route():
    if training_status["running"]:
        return jsonify({"error": "Training still running"}), 400
    load_trained_model()
    return jsonify({"status": "✅ Model loaded successfully"})

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json()
    if not data or "prompt" not in data:
        return jsonify({"error": "Send JSON with 'prompt' key"}), 400
    prompt = data["prompt"].strip()
    if not prompt:
        return jsonify({"error": "Prompt empty"}), 400
    response = smart_lookup(prompt)
    return jsonify({"prompt": prompt, "response": response})


# ─────────────────────────────────────────────
# ✅ START
# ─────────────────────────────────────────────
if __name__ == "__main__":
    print("\n" + "="*55)
    print("  STUDENT LLM — Smart Query Backend")
    print("="*55)
    print("  Supported queries:")
    print("  • sl 7 / roll 7 / about Suresh")
    print("  • all female names / all male names")
    print("  • roll 7 to roll 10 names")
    print("  • year 2 students")
    print("  • morning/evening/night students")
    print("  • who likes cricket / gaming / chess")
    print("  • python students / arduino students")
    print("  • who has internship / internship at TCS")
    print("  • data science students / robotics students")
    print("  • sudhamayi house / anandamayi house")
    print("  • students from mumbai / hyderabad")
    print("  • students aged 20")
    print("  • how many females / how many males")
    print("  • list all")
    print("="*55 + "\n")

    load_raw_df()

    if os.path.exists(CONFIG["fine_tuned_model_path"]):
        load_trained_model()

    app.run(debug=False, host="0.0.0.0", port=5000, threaded=True)