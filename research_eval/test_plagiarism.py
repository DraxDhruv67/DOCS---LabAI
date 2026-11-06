import re
import json

def tokenize_code(code: str) -> set:
    # Exact reproduction of tokenizeCode from src/app/api/faculty/plagiarism/route.ts
    sanitized = re.sub(r'/\*[\s\S]*?\*/|//.*', '', code)
    sanitized = re.sub(r'#.*', '', sanitized)
    sanitized = re.sub(r'\b(int|float|double|char|var|let|const|def|function|return|if|else|for|while|import|include)\b', 'TOK_KEY', sanitized)
    sanitized = re.sub(r'[a-zA-Z_][a-zA-Z0-9_]*', 'VAR', sanitized)
    sanitized = re.sub(r'\s+', '', sanitized)

    tokens = set()
    k = 4
    for i in range(len(sanitized) - k + 1):
        tokens.add(sanitized[i:i+k])
    return tokens

def compute_similarity(code1: str, code2: str) -> int:
    s1 = tokenize_code(code1)
    s2 = tokenize_code(code2)
    if not s1 or not s2:
        return 0
    intersection = s1.intersection(s2)
    union = s1.union(s2)
    return round((len(intersection) / len(union)) * 100)

# 1. C PROGRAM SUBMISSIONS (Problem: Sum of an Array)
c_submissions = {
    "S1_Original": """
#include <stdio.h>
int main() {
    int n, sum = 0;
    scanf("%d", &n);
    int arr[100];
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
        sum += arr[i];
    }
    printf("%d\\n", sum);
    return 0;
}
""",
    "S2_RenamedVars": """
#include <stdio.h>
int main() {
    int length, total = 0;
    scanf("%d", &length);
    int numbers[100];
    for (int idx = 0; idx < length; idx++) {
        scanf("%d", &numbers[idx]);
        total += numbers[idx];
    }
    printf("%d\\n", total);
    return 0;
}
""",
    "S3_CommentsChanged": """
#include <stdio.h>
// Calculate cumulative sum of array elements
// Author: Student submission
int main() {
    /* Read count of elements */
    int n, sum = 0;
    scanf("%d", &n);
    int arr[100];
    // Loop through all inputs
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
        sum += arr[i]; // add current element
    }
    printf("%d\\n", sum);
    return 0;
}
""",
    "S4_StatementsReordered": """
#include <stdio.h>
int main() {
    int arr[100];
    int sum = 0;
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }
    for (int i = 0; i < n; i++) {
        sum += arr[i];
    }
    printf("%d\\n", sum);
    return 0;
}
""",
    "S5_ForToWhile": """
#include <stdio.h>
int main() {
    int n, sum = 0;
    scanf("%d", &n);
    int arr[100];
    int i = 0;
    while (i < n) {
        scanf("%d", &arr[i]);
        sum += arr[i];
        i++;
    }
    printf("%d\\n", sum);
    return 0;
}
""",
    "S6_Recursive": """
#include <stdio.h>
int arraySum(int arr[], int n) {
    if (n <= 0) return 0;
    return arr[n - 1] + arraySum(arr, n - 1);
}
int main() {
    int n;
    scanf("%d", &n);
    int arr[100];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    printf("%d\\n", arraySum(arr, n));
    return 0;
}
""",
    "S7_DifferentProgram": """
#include <stdio.h>
int main() {
    char str[100];
    scanf("%s", str);
    int count = 0;
    while (str[count] != '\\0') {
        count++;
    }
    printf("Length: %d\\n", count);
    return 0;
}
""",
    "S8_AI_HeavilyCommented": """
#include <stdio.h>
/**
 * @brief Computes the sum of integer array elements.
 * Time Complexity: O(N)
 * Space Complexity: O(N)
 */
int main() {
    // Step 1: Initialize variables
    int n, sum = 0;
    if (scanf("%d", &n) != 1) return 0;
    
    // Step 2: Allocate array and read elements
    int arr[100];
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
        sum += arr[i];
    }
    
    // Step 3: Print the result
    printf("%d\\n", sum);
    return 0;
}
""",
    "Indep1_PointerApproach": """
#include <stdio.h>
int main() {
    int count, val, total = 0;
    scanf("%d", &count);
    while (count--) {
        scanf("%d", &val);
        total += val;
    }
    printf("%d\\n", total);
    return 0;
}
""",
    "Indep2_PureFunctional": """
#include <stdio.h>
#include <stdlib.h>
int main() {
    int size;
    if (scanf("%d", &size) != 1) return 1;
    int *data = (int *)malloc(size * sizeof(int));
    int accumulator = 0;
    for (int *ptr = data; ptr < data + size; ptr++) {
        scanf("%d", ptr);
        accumulator += *ptr;
    }
    printf("%d\\n", accumulator);
    free(data);
    return 0;
}
"""
}

keys = list(c_submissions.keys())
matrix = {}
print("=== C SUBMISSION PAIRWISE SIMILARITY MATRIX (%) ===")
header = f"{'Submission':<25} | " + " | ".join(f"{k[:6]:>6}" for k in keys)
print(header)
print("-" * len(header))

for k1 in keys:
    row = []
    matrix[k1] = {}
    for k2 in keys:
        sim = compute_similarity(c_submissions[k1], c_submissions[k2])
        matrix[k1][k2] = sim
        row.append(f"{sim:>6}")
    print(f"{k1:<25} | " + " | ".join(row))

with open('research_eval/c_plagiarism_matrix.json', 'w') as out:
    json.dump(matrix, out, indent=2)

print("\nSaved C Plagiarism Matrix to research_eval/c_plagiarism_matrix.json")
