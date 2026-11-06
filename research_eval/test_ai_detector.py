import re
import json

def heuristic_ai_check(code: str, language: str = 'text'):
    if not code or not code.strip():
        return {
            'aiLikelihood': 0,
            'riskLevel': 'LOW',
            'indicators': ['No code provided'],
            'verdict': 'Empty submission'
        }

    lines = code.split('\n')
    total_lines = len(lines)
    indicators = []
    score = 0

    # 1. AI Comment patterns
    ai_comment_patterns = [
        (r'(time\s*complexity|space\s*complexity|O\([1nNlogk\^]+\))', 'Big-O / algorithmic complexity annotations'),
        (r'//\s*(base\s*case|recursive\s*case|driver\s*code|helper\s*function)', 'Textbook code segmentation comments'),
        (r'//\s*(step\s*\d|initialize|iterate|loop\s*through|check\s*if)', 'Step-by-step explanatory commentary'),
        (r'/\*\*[\s\S]*?@(param|returns|brief|author)[\s\S]*?\*/', 'Formal docstring documentation (@param/@return)'),
        (r'(here\s+is\s+(the\s+)?(complete|updated|solution|code)|note\s*:)', 'Conversational LLM response preamble residue'),
    ]

    for pat, name in ai_comment_patterns:
        if re.search(pat, code, re.IGNORECASE):
            score += 18
            indicators.append(name)

    # 2. Comment line ratio
    comment_lines = 0
    for l in lines:
        t = l.strip()
        if t.startswith('//') or t.startswith('#') or t.startswith('/*') or t.startswith('*'):
            comment_lines += 1
    comment_ratio = comment_lines / max(1, total_lines)

    if comment_ratio > 0.35:
        score += 20
        indicators.append(f'Abnormally high comment density ({round(comment_ratio * 100)}% comments)')
    elif comment_ratio > 0.2:
        score += 10
        indicators.append(f'High comment-to-code ratio ({round(comment_ratio * 100)}%)')

    # 3. Canonical LLM variable naming
    canonical_names = ['current', 'temp', 'result', 'buffer', 'output', 'isValid', 'visited', 'matrix', 'dummyNode', 'prevNode', 'nextNode']
    matches = [name for name in canonical_names if re.search(rf'\b{name}\b', code)]
    if len(matches) >= 4:
        score += 16
        indicators.append(f'High density of standard LLM variable naming conventions ({", ".join(matches[:4])})')
    elif len(matches) >= 2:
        score += 8

    # 4. Defensive guard clauses
    defensive_checks = [
        r'if\s*\([^)]*==\s*NULL\s*\)\s*return',
        r'if\s*\([^)]*==\s*nullptr\s*\)\s*return',
        r'if\s*\(argc\s*<\s*\d\)',
        r'if\s*\(![a-zA-Z0-9_]+\)\s*return',
        r'std::ios_base::sync_with_stdio\(false\)',
    ]
    def_count = sum(1 for chk in defensive_checks if re.search(chk, code, re.IGNORECASE))
    if def_count >= 2:
        score += 12
        indicators.append('Defensive memory/NULL guard clauses typical of LLM code synthesis')

    # 5. Indentation uniformity
    uniform_4_spaces = sum(1 for l in lines if re.match(r'^ {4}[a-zA-Z0-9_]', l))
    if total_lines > 10 and (uniform_4_spaces / total_lines) > 0.4:
        score += 8
        indicators.append('Flawless uniform indentation and bracket structuring')

    ai_likelihood = min(96, max(8, score))
    risk_level = 'LOW'
    if ai_likelihood >= 60:
        risk_level = 'HIGH'
    elif ai_likelihood >= 35:
        risk_level = 'MODERATE'

    verdict = 'Code exhibits authentic human-student authoring style.'
    if risk_level == 'HIGH':
        verdict = 'High probability of synthetic AI generation (ChatGPT / Copilot / Claude patterns detected).'
    elif risk_level == 'MODERATE':
        verdict = 'Moderate signs of AI assistance or heavily structured reference code template.'

    if not indicators:
        indicators.append('Natural variable naming and human-paced coding signatures')

    return {
        'aiLikelihood': ai_likelihood,
        'riskLevel': risk_level,
        'indicators': indicators,
        'verdict': verdict
    }

# 10 Test Programs (5 Human-style, 5 AI-style)
test_programs = {
    "H1_QuickC_WhileLoop": """
#include <stdio.h>
int main(){
  int n, i=1, s=0;
  scanf("%d", &n);
  while(i<=n){
    s += i;
    i++;
  }
  printf("%d\\n", s);
  return 0;
}
""",
    "H2_SimplePython_Even": """
n = int(input())
for i in range(1, 21):
    if i % 2 == 0:
        print(i, end=' ')
print()
""",
    "H3_MessyCPP_OperatorOverload": """
#include <iostream>
using namespace std;
class Num {
public:
  int v;
  Num(int val): v(val) {}
  Num operator+(Num b) {
    return Num(v + b.v);
  }
  Num operator-() {
    return Num(-v);
  }
};
int main() {
  int x, y;
  cin >> x >> y;
  Num n1(x), n2(y);
  Num n3 = n1 + n2;
  Num n4 = -n1;
  cout << n3.v << " " << n4.v << endl;
  return 0;
}
""",
    "H4_Human_ArrayHighestEven": """
#include <stdio.h>
#include <stdlib.h>
int main() {
    int *a = (int*)malloc(20 * sizeof(int));
    int max = -1;
    for(int i=0; i<20; i++) {
        scanf("%d", &a[i]);
        if(a[i]%2 == 0) {
            if(max == -1 || a[i] > max) max = a[i];
        }
    }
    printf("%d\\n", max);
    free(a);
    return 0;
}
""",
    "H5_Human_VowelConsonant": """
#include <stdio.h>
int isVowel(char c) {
    if(c=='a'||c=='e'||c=='i'||c=='o'||c=='u'||c=='A'||c=='E'||c=='I'||c=='O'||c=='U') return 1;
    return 0;
}
int main() {
    char ch;
    scanf(" %c", &ch);
    if(isVowel(ch)) printf("Vowel\\n");
    else printf("Consonant\\n");
    return 0;
}
""",
    "AI1_ChatGPT_ArraySum": """
#include <stdio.h>
#include <stdlib.h>

/**
 * @brief Computes the sum of elements in an integer array.
 * Time Complexity: O(N)
 * Space Complexity: O(N)
 */
int main(int argc, char *argv[]) {
    // Step 1: Check if input arguments or array allocation is valid
    if (argc < 1) return 0;
    
    int current = 0;
    int temp = 0;
    int result = 0;
    int buffer = 0;
    
    int n;
    if (scanf("%d", &n) != 1) return 0;
    if (n == NULL) return 0;
    
    // Step 2: Loop through array and accumulate result
    for (int i = 0; i < n; i++) {
        scanf("%d", &temp);
        result += temp;
    }
    
    // Step 3: Output final result
    printf("%d\\n", result);
    return 0;
}
""",
    "AI2_Copilot_Fibonacci": """
#include <iostream>
#include <vector>

// Helper function to generate Fibonacci sequence
// Time complexity: O(N)
// Space complexity: O(N)
void generateFibonacci(int n) {
    // Base case handling
    if (n <= 0) return;
    
    std::vector<int> current;
    current.push_back(0);
    if (n > 1) current.push_back(1);
    
    // Step 1: Iterate and compute next elements
    for (int i = 2; i < n; i++) {
        int temp = current[i - 1] + current[i - 2];
        current.push_back(temp);
    }
    
    for (int num : current) {
        std::cout << num << " ";
    }
    std::cout << "\\n";
}

int main() {
    generateFibonacci(10);
    return 0;
}
""",
    "AI3_Claude_BinarySearch": """
#include <stdio.h>
#include <stdbool.h>

/**
 * @param arr Sorted input array
 * @param target Value to search
 * @return Index of target or -1
 */
int binarySearch(int arr[], int size, int target) {
    // Step 1: Initialize search boundary pointers
    int current = 0;
    int result = -1;
    bool isValid = true;
    int temp = 0;
    
    int left = 0, right = size - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}
""",
    "AI4_GPT4_PreambleResidue": """
// Here is the complete code solution for the employee salary increment problem:
#include <iostream>
#include <string>
using namespace std;

class Employee {
    int id;
    string name;
    double salary;
public:
    void getDetails() {
        cin >> id >> name >> salary;
    }
    void displayIncremented() {
        cout << id << " " << name << " " << salary * 1.10 << endl;
    }
};

int main() {
    Employee emp;
    emp.getDetails();
    emp.displayIncremented();
    return 0;
}
""",
    "AI5_OverCommented_Python": """
\"\"\"
Author: AI Code Generator
Description: Problem 14 - Vowel or Consonant Identification
Time Complexity: O(1)
Space Complexity: O(1)
\"\"\"

def check_character(ch: str) -> None:
    # Step 1: Normalize input character to lowercase
    current = ch.lower()
    
    # Step 2: Check if character is a member of the vowels set
    vowels = {'a', 'e', 'i', 'o', 'u'}
    
    # Step 3: Determine result and display output
    if current in vowels:
        print("Vowel")
    else:
        print("Consonant")

if __name__ == '__main__':
    c = input().strip()
    check_character(c)
"""
}

results = {}
print("=== AI-CODE DETECTOR BENCHMARK (10 PROGRAMS) ===")
print(f"{'Program Label':<28} | {'Type':<8} | {'Score %':<8} | {'Risk':<10} | {'Indicators Found'}")
print("-" * 90)

for name, code in test_programs.items():
    res = heuristic_ai_check(code)
    ptype = "HUMAN" if name.startswith("H") else "AI"
    ind_str = ", ".join(res['indicators']) if res['indicators'] else "None"
    print(f"{name:<28} | {ptype:<8} | {res['aiLikelihood']:>6}% | {res['riskLevel']:<10} | {ind_str}")
    results[name] = res

with open('research_eval/ai_detector_benchmark.json', 'w') as out:
    json.dump(results, out, indent=2)

print("\nSaved benchmark results to research_eval/ai_detector_benchmark.json")
