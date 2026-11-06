import re
import json

def tokenize_code(code: str) -> set:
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

py_submissions = {
    "S1_Original": """
n = int(input())
arr = list(map(int, input().split()))
total = 0
for x in arr:
    total += x
print(total)
""",
    "S2_RenamedVars": """
size = int(input())
numbers = list(map(int, input().split()))
accumulator = 0
for val in numbers:
    accumulator += val
print(accumulator)
""",
    "S3_CommentsChanged": """
# Calculate sum of array
# Author: Lab student
n = int(input()) # read size
arr = list(map(int, input().split())) # read list
total = 0
# iterate over list
for x in arr:
    total += x
print(total)
""",
    "S4_StatementsReordered": """
total = 0
n = int(input())
arr = list(map(int, input().split()))
for i in range(len(arr)):
    total += arr[i]
print(total)
""",
    "S5_ForToWhile": """
n = int(input())
arr = list(map(int, input().split()))
total = 0
i = 0
while i < len(arr):
    total += arr[i]
    i += 1
print(total)
""",
    "S6_Recursive": """
def array_sum(lst):
    if not lst:
        return 0
    return lst[0] + array_sum(lst[1:])

n = int(input())
arr = list(map(int, input().split()))
print(array_sum(arr))
""",
    "S7_DifferentProgram": """
s = input()
vowels = "aeiouAEIOU"
count = 0
for ch in s:
    if ch in vowels:
        count += 1
print(count)
""",
    "S8_AI_HeavilyCommented": """
\"\"\"
Computes the sum of elements in an array.
Time Complexity: O(N)
Space Complexity: O(1)
\"\"\"
def compute_array_sum() -> None:
    # Step 1: Read input array
    n = int(input())
    arr = list(map(int, input().split()))
    
    # Step 2: Accumulate sum
    total = 0
    for num in arr:
        total += num
        
    # Step 3: Display result
    print(total)

if __name__ == '__main__':
    compute_array_sum()
""",
    "Indep1_BuiltinSum": """
input()
print(sum(map(int, input().split())))
""",
    "Indep2_ReduceLambda": """
from functools import reduce
n = int(input())
items = [int(x) for x in input().split()]
ans = reduce(lambda a, b: a + b, items, 0)
print(ans)
"""
}

keys = list(py_submissions.keys())
matrix = {}
print("=== PYTHON SUBMISSION PAIRWISE SIMILARITY MATRIX (%) ===")
header = f"{'Submission':<25} | " + " | ".join(f"{k[:6]:>6}" for k in keys)
print(header)
print("-" * len(header))

for k1 in keys:
    row = []
    matrix[k1] = {}
    for k2 in keys:
        sim = compute_similarity(py_submissions[k1], py_submissions[k2])
        matrix[k1][k2] = sim
        row.append(f"{sim:>6}")
    print(f"{k1:<25} | " + " | ".join(row))

with open('research_eval/python_plagiarism_matrix.json', 'w') as out:
    json.dump(matrix, out, indent=2)

print("\nSaved Python Plagiarism Matrix to research_eval/python_plagiarism_matrix.json")
