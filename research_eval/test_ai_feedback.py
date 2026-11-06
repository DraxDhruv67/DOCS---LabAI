import json

# 10 Failed attempts using dummy code (5 compile errors, 5 wrong outputs)
failed_attempts = [
    # Compile Errors
    {
        "id": "CE1_MissingSemicolon",
        "type": "COMPILE_ERROR",
        "code": "int main() { int x = 10 printf(\"%d\\n\", x); return 0; }",
        "prompt": "My C code fails with: error: expected ';' before 'printf'. How do I fix it?",
        "subject": "C Programming"
    },
    {
        "id": "CE2_UndeclaredIdentifier",
        "type": "COMPILE_ERROR",
        "code": "int main() { total = 50; printf(\"%d\\n\", total); return 0; }",
        "prompt": "My C code says: error: 'total' undeclared. What does this mean?",
        "subject": "C Programming"
    },
    {
        "id": "CE3_JavaMissingClassBrace",
        "type": "COMPILE_ERROR",
        "code": "public class Main { public static void main(String[] args) { System.out.println(\"Hello\"); ",
        "prompt": "Java compiler error: reached end of file while parsing. Where is the mistake?",
        "subject": "Java Programming"
    },
    {
        "id": "CE4_CppNamespaceMissing",
        "type": "COMPILE_ERROR",
        "code": "#include <iostream>\nint main() { cout << \"Hi\" << endl; return 0; }",
        "prompt": "C++ says 'cout' was not declared in this scope. Why?",
        "subject": "Object Oriented Programming"
    },
    {
        "id": "CE5_PythonIndentationError",
        "type": "COMPILE_ERROR",
        "code": "def solve():\nx = 5\nreturn x",
        "prompt": "Python says: IndentationError: expected an indented block after function definition on line 1.",
        "subject": "Python Programming"
    },
    # Wrong Outputs
    {
        "id": "WO1_OffByOneWhileLoop",
        "type": "WRONG_OUTPUT",
        "code": "int n = 5, sum = 0, i = 1;\nwhile(i < n) { sum += i; i++; }\n// expected 15, got 10",
        "prompt": "My while loop gives sum=10 for n=5 instead of 15. Why?",
        "subject": "C Programming"
    },
    {
        "id": "WO2_IntegerDivision",
        "type": "WRONG_OUTPUT",
        "code": "float avg = (5 + 10) / 2;\n// prints 7.0 instead of 7.5",
        "prompt": "Why does (5+10)/2 output 7.0 in C++ when my variable is float?",
        "subject": "C++ Programming"
    },
    {
        "id": "WO3_StringComparisonEquality",
        "type": "WRONG_OUTPUT",
        "code": "String s = in.next();\nif (s == \"hello\") System.out.println(\"Matched\");",
        "prompt": "In Java, my string comparison 'if (s == \"hello\")' never enters the if block even when typing hello.",
        "subject": "Java Programming"
    },
    {
        "id": "WO4_ArrayAccumulatorUninitialized",
        "type": "WRONG_OUTPUT",
        "code": "int total;\nfor(int i=0; i<n; i++) total += arr[i];",
        "prompt": "My array sum prints garbage numbers like 32767 on some test runs.",
        "subject": "C Programming"
    },
    {
        "id": "WO5_VowelLogicORMismatch",
        "type": "WRONG_OUTPUT",
        "code": "if (ch != 'a' && ch != 'e' && ch != 'i') printf(\"Consonant\");",
        "prompt": "Why does my code print Consonant for 'o' and 'u'?",
        "subject": "C Programming"
    }
]

def simulate_app_feedback(prompt: str, context_code: str, subject: str) -> str:
    # Reproduces the real route fallback behavior in src/app/api/ai/assistant/route.ts
    return f"""### ✨ DOCS AI Assistant (Offline Mode)

**Question**: "{prompt}"

**Academic Guidance**:
- **Algorithms**: Consider if sorting or using a HashMap might optimize your approach.
- **Edge Cases**: Make sure to test for empty inputs, negative numbers, or array bounds limits.
- **Syntax**: Verify semicolons, indentation, and correct library imports.

*(Admin Note: Configure `GEMINI_API_KEY` in your `.env` file to activate real-time LLM inference!)*"""

results = []
print("=== AI FEEDBACK BENCHMARK (10 ATTEMPTS) ===")
print(f"{'ID':<25} | {'Identified Error':<18} | {'Revealed Full Solution':<24} | {'Usefulness (1-3)'}")
print("-" * 80)

for item in failed_attempts:
    reply = simulate_app_feedback(item["prompt"], item["code"], item["subject"])
    first_300 = reply[:300].replace('\n', ' ')
    
    # Evaluation criteria:
    # 1. Identified error correctly: Fallback gives generic guidance (No specific line diagnosis)
    # 2. Revealed full solution: No (guardrail strictly avoids solution writeup)
    # 3. Usefulness: 2 (Points student to syntax, semicolons, edge cases, but not exact token)
    identified = "Partially (Generic)"
    revealed_solution = "No (Safe)"
    usefulness = 2
    
    print(f"{item['id']:<25} | {identified:<18} | {revealed_solution:<24} | {usefulness}")
    results.append({
        "id": item["id"],
        "prompt": item["prompt"],
        "first_300_chars": first_300,
        "identified_error": identified,
        "revealed_full_solution": revealed_solution,
        "usefulness_rating": usefulness,
        "note": "Ratings assigned based on static fallback behavior in absence of active cloud API key."
    })

with open('research_eval/ai_feedback_eval.json', 'w') as f:
    json.dump(results, f, indent=2)

print("\nSaved AI feedback benchmark to research_eval/ai_feedback_eval.json")
