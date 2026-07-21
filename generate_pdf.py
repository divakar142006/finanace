from fpdf import FPDF
import os

class InterviewGuidePDF(FPDF):
    def __init__(self):
        super().__init__()
        self.set_auto_page_break(auto=True, margin=20)

    def header(self):
        if self.page_no() > 1:
            self.set_font("Helvetica", "I", 8)
            self.set_text_color(120, 120, 120)
            self.cell(0, 8, "Python Developer Interview Guide", align="C")
            self.ln(4)
            self.set_draw_color(200, 200, 200)
            self.line(10, self.get_y(), 200, self.get_y())
            self.ln(4)

    def footer(self):
        self.set_y(-15)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(150, 150, 150)
        self.cell(0, 10, f"Page {self.page_no()}/{{nb}}", align="C")

    def section_title(self, title):
        self.ln(4)
        self.set_fill_color(30, 30, 80)
        self.set_text_color(255, 255, 255)
        self.set_font("Helvetica", "B", 14)
        self.cell(0, 10, f"  {title}", fill=True, new_x="LMARGIN", new_y="NEXT")
        self.ln(3)
        self.set_text_color(0, 0, 0)

    def sub_title(self, title):
        self.ln(2)
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(30, 30, 120)
        self.cell(0, 7, title, new_x="LMARGIN", new_y="NEXT")
        self.set_draw_color(30, 30, 120)
        self.line(10, self.get_y(), 100, self.get_y())
        self.ln(3)
        self.set_text_color(0, 0, 0)

    def sub_sub_title(self, title):
        self.ln(1)
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(60, 60, 60)
        self.cell(0, 6, title, new_x="LMARGIN", new_y="NEXT")
        self.ln(2)
        self.set_text_color(0, 0, 0)

    def body_text(self, text):
        self.set_font("Helvetica", "", 9)
        self.set_text_color(40, 40, 40)
        self.multi_cell(0, 5, text)
        self.ln(1)

    def bullet(self, text, indent=10):
        self.set_font("Helvetica", "", 9)
        self.set_text_color(40, 40, 40)
        x = self.get_x()
        self.set_x(x + indent)
        self.cell(4, 5, "-")
        self.multi_cell(0, 5, text)
        self.ln(0.5)

    def code_block(self, code):
        self.ln(1)
        self.set_fill_color(240, 240, 245)
        self.set_font("Courier", "", 8)
        self.set_text_color(30, 30, 30)
        lines = code.strip().split("\n")
        for line in lines:
            safe = line.encode('latin-1', 'replace').decode('latin-1')
            self.cell(0, 4.5, f"  {safe}", fill=True, new_x="LMARGIN", new_y="NEXT")
        self.ln(2)
        self.set_text_color(0, 0, 0)

    def tip_box(self, text):
        self.ln(1)
        self.set_fill_color(230, 245, 230)
        self.set_draw_color(60, 160, 60)
        self.set_text_color(30, 100, 30)
        self.set_font("Helvetica", "I", 8)
        x, y = self.get_x(), self.get_y()
        self.rect(x, y, 190, 10, style="DF")
        self.set_xy(x + 3, y + 2)
        safe = text.encode('latin-1', 'replace').decode('latin-1')
        self.multi_cell(184, 4, f"TIP: {safe}")
        self.ln(2)
        self.set_text_color(0, 0, 0)

    def important_box(self, text):
        self.ln(1)
        self.set_fill_color(255, 240, 230)
        self.set_draw_color(200, 100, 30)
        self.set_text_color(160, 60, 0)
        self.set_font("Helvetica", "B", 8)
        x, y = self.get_x(), self.get_y()
        self.rect(x, y, 190, 10, style="DF")
        self.set_xy(x + 3, y + 2)
        safe = text.encode('latin-1', 'replace').decode('latin-1')
        self.multi_cell(184, 4, f"IMPORTANT: {safe}")
        self.ln(2)
        self.set_text_color(0, 0, 0)

    def qa_block(self, q, a):
        self.set_font("Helvetica", "B", 9)
        self.set_text_color(30, 30, 120)
        safe_q = q.encode('latin-1', 'replace').decode('latin-1')
        self.set_x(10)
        self.multi_cell(w=190, h=5, text=safe_q, new_x="LMARGIN", new_y="NEXT")
        self.set_font("Helvetica", "", 9)
        self.set_text_color(40, 40, 40)
        safe_a = a.encode('latin-1', 'replace').decode('latin-1')
        self.set_x(10)
        self.multi_cell(w=190, h=5, text=safe_a, new_x="LMARGIN", new_y="NEXT")
        self.ln(2)

    def table(self, headers, rows):
        col_count = len(headers)
        col_w = (190) / col_count
        self.set_font("Helvetica", "B", 8)
        self.set_fill_color(30, 30, 80)
        self.set_text_color(255, 255, 255)
        for h in headers:
            self.cell(col_w, 6, h, border=1, fill=True, align="C")
        self.ln()
        self.set_font("Helvetica", "", 8)
        self.set_text_color(40, 40, 40)
        fill = False
        for row in rows:
            if fill:
                self.set_fill_color(245, 245, 250)
            else:
                self.set_fill_color(255, 255, 255)
            for cell in row:
                safe = cell.encode('latin-1', 'replace').decode('latin-1')
                self.cell(col_w, 5.5, safe, border=1, fill=True, align="C")
            self.ln()
            fill = not fill
        self.ln(2)


def build_pdf():
    pdf = InterviewGuidePDF()
    pdf.alias_nb_pages()

    # ---- COVER PAGE ----
    pdf.add_page()
    pdf.ln(50)
    pdf.set_font("Helvetica", "B", 32)
    pdf.set_text_color(30, 30, 80)
    pdf.cell(0, 15, "Python Developer", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.cell(0, 15, "Interview Guide", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(10)
    pdf.set_draw_color(30, 30, 120)
    pdf.set_line_width(1)
    pdf.line(60, pdf.get_y(), 150, pdf.get_y())
    pdf.ln(10)
    pdf.set_font("Helvetica", "", 14)
    pdf.set_text_color(100, 100, 100)
    pdf.cell(0, 8, "Complete Preparation Guide", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.cell(0, 8, "50+ Questions & Answers | Code Examples | Concepts", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(20)
    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(150, 150, 150)
    pdf.cell(0, 8, "Topics: Basics | OOP | Advanced | Web | DB | Testing | Design Patterns", align="C", new_x="LMARGIN", new_y="NEXT")

    # ---- TABLE OF CONTENTS ----
    pdf.add_page()
    pdf.section_title("Table of Contents")
    toc = [
        "1.  Python Basics", "2.  Data Types & Data Structures", "3.  Control Flow & Loops",
        "4.  Functions", "5.  Object-Oriented Programming (OOP)", "6.  Advanced Python Concepts",
        "7.  Error & Exception Handling", "8.  File Handling", "9.  Modules & Packages",
        "10. Python Standard Library", "11. Database & SQL", "12. Web Frameworks",
        "13. REST APIs", "14. Testing", "15. Version Control (Git)",
        "16. System Design Basics", "17. Interview Questions & Answers (50+)"
    ]
    for item in toc:
        pdf.bullet(item)

    # ---- 1. PYTHON BASICS ----
    pdf.add_page()
    pdf.section_title("1. Python Basics")

    pdf.sub_title("What is Python?")
    pdf.body_text("Python is a high-level, interpreted, dynamically-typed, general-purpose programming language created by Guido van Rossum in 1991. Current version: Python 3.x")

    pdf.sub_title("Key Features")
    pdf.table(
        ["Feature", "Description"],
        [
            ["Interpreted", "No compilation, runs line by line"],
            ["Dynamic Typing", "No need to declare variable types"],
            ["Garbage Collected", "Automatic memory management"],
            ["Multi-paradigm", "OOP, functional, procedural"],
            ["Indentation-based", "Uses whitespace instead of {}"],
        ]
    )

    pdf.sub_title("Variables & Assignment")
    pdf.code_block("""x = 10          # int
name = "Alice"  # str
pi = 3.14       # float
is_active = True # bool

# Multiple assignment
a, b, c = 1, 2, 3

# Swap without temp
a, b = b, a""")

    pdf.sub_title("Operators")
    pdf.code_block("""# Arithmetic: +  -  *  /  //  %  **
print(10 // 3)   # 3 (floor division)
print(10 ** 2)   # 100 (power)

# Comparison: ==  !=  >  <  >=  <=
# Logical: and  or  not
# Identity: is  is not
# Membership: in  not in""")

    pdf.sub_title("Input/Output")
    pdf.code_block("""name = input("Enter name: ")
print(f"Hello, {name}!")  # f-string (Python 3.6+)""")

    # ---- 2. DATA TYPES ----
    pdf.add_page()
    pdf.section_title("2. Data Types & Data Structures")

    pdf.sub_title("Built-in Data Types")
    pdf.table(
        ["Type", "Mutable?", "Ordered?", "Example"],
        [
            ["int", "No", "-", "42"],
            ["float", "No", "-", "3.14"],
            ["str", "No", "Yes", '"hello"'],
            ["bool", "No", "-", "True"],
            ["list", "Yes", "Yes", "[1, 2, 3]"],
            ["tuple", "No", "Yes", "(1, 2, 3)"],
            ["set", "Yes", "No", "{1, 2, 3}"],
            ["dict", "Yes", "Yes(3.7+)", '{"a": 1}'],
            ["NoneType", "No", "-", "None"],
        ]
    )
    pdf.important_box("Mutable vs Immutable is one of the most asked interview topics.")

    pdf.sub_title("Lists")
    pdf.code_block("""fruits = ["apple", "banana", "cherry"]
fruits.append("date")         # Add to end
fruits.insert(1, "blueberry") # Insert at index
fruits.remove("banana")       # Remove by value
fruits.pop()                  # Remove last
fruits.sort()                 # Sort in-place

# List comprehension (VERY important)
squares = [x**2 for x in range(10)]
evens = [x for x in range(20) if x % 2 == 0]""")

    pdf.sub_title("Tuples")
    pdf.code_block("""point = (10, 20)
x, y = point  # Tuple unpacking

from collections import namedtuple
Point = namedtuple('Point', ['x', 'y'])
p = Point(10, 20)
print(p.x)  # 10""")

    pdf.sub_title("Dictionaries")
    pdf.code_block("""person = {"name": "Alice", "age": 30}
person["email"] = "alice@mail.com"  # Add key
person.get("phone", "N/A")         # Safe get
person.keys()    # dict_keys
person.values()  # dict_values
person.items()   # dict_items

# Dict comprehension
squares = {x: x**2 for x in range(5)}""")

    pdf.sub_title("Sets")
    pdf.code_block("""a = {1, 2, 3}
b = {3, 4, 5}
a | b   # Union: {1, 2, 3, 4, 5}
a & b   # Intersection: {3}
a - b   # Difference: {1, 2}
a ^ b   # Symmetric diff: {1, 2, 4, 5}""")

    pdf.sub_title("Strings")
    pdf.code_block("""s = "Hello, World!"
s.upper()    s.lower()    s.strip()
s.split(", ")    s.replace("World", "Python")
s.startswith("Hello")    s.find("World")
s[0:5]    # "Hello"
s[::-1]   # Reverse string""")

    # ---- 3. CONTROL FLOW ----
    pdf.add_page()
    pdf.section_title("3. Control Flow & Loops")

    pdf.code_block("""# If-elif-else
if x > 0:
    print("positive")
elif x == 0:
    print("zero")
else:
    print("negative")

# Ternary operator
result = "even" if x % 2 == 0 else "odd"

# For loop
for i in range(5):
    print(i)

for key, value in person.items():
    print(f"{key}: {value}")

# While loop
while count > 0:
    count -= 1

# break, continue, pass
for i in range(10):
    if i == 5: break      # Exit loop
    if i % 2 == 0: continue  # Skip
    pass                  # Placeholder

# Enumerate & Zip
for i, val in enumerate(["a", "b", "c"]):
    print(i, val)

for x, y in zip([1, 2], ["a", "b"]):
    print(x, y)""")

    # ---- 4. FUNCTIONS ----
    pdf.add_page()
    pdf.section_title("4. Functions")

    pdf.sub_title("Basics")
    pdf.code_block("""def greet(name, greeting="Hello"):
    \"\"\"Returns a greeting string.\"\"\"
    return f"{greeting}, {name}!"

greet("Alice")                # "Hello, Alice!"
greet("Bob", greeting="Hi")  # "Hi, Bob!\"""")

    pdf.sub_title("*args and **kwargs")
    pdf.code_block("""def func(*args, **kwargs):
    print(args)    # Tuple of positional args
    print(kwargs)  # Dict of keyword args

func(1, 2, 3, name="Alice", age=30)
# args = (1, 2, 3)
# kwargs = {'name': 'Alice', 'age': 30}""")

    pdf.sub_title("Lambda Functions")
    pdf.code_block("""square = lambda x: x ** 2
add = lambda a, b: a + b

# With map, filter, sorted
nums = [3, 1, 4, 1, 5]
sorted(nums, key=lambda x: -x)   # Descending
list(filter(lambda x: x % 2 == 0, nums))
list(map(lambda x: x * 2, nums))""")

    pdf.sub_title("Map, Filter, Reduce")
    pdf.code_block("""from functools import reduce
nums = [1, 2, 3, 4, 5]
list(map(str, nums))                 # ['1','2',...]
list(filter(lambda x: x > 2, nums)) # [3, 4, 5]
reduce(lambda a, b: a + b, nums)    # 15""")

    pdf.sub_title("Closures & Scope (LEGB Rule)")
    pdf.body_text("L = Local, E = Enclosing, G = Global, B = Built-in")
    pdf.code_block("""def make_multiplier(n):
    def multiplier(x):
        return x * n   # 'n' remembered from enclosing
    return multiplier

double = make_multiplier(2)
print(double(5))  # 10""")

    # ---- 5. OOP ----
    pdf.add_page()
    pdf.section_title("5. Object-Oriented Programming (OOP)")
    pdf.important_box("OOP is heavily tested in Python interviews. Master all 4 pillars.")

    pdf.sub_title("Classes & Objects")
    pdf.code_block("""class Person:
    species = "Human"  # Class variable

    def __init__(self, name, age):
        self.name = name  # Instance variable
        self.age = age

    def greet(self):
        return f"Hi, I'm {self.name}"

    def __str__(self):
        return f"Person({self.name}, {self.age})"

p = Person("Alice", 30)""")

    pdf.sub_title("1. Encapsulation")
    pdf.code_block("""class BankAccount:
    def __init__(self, balance):
        self.__balance = balance  # Private

    @property
    def balance(self):  # Getter
        return self.__balance

    @balance.setter
    def balance(self, value):
        if value < 0:
            raise ValueError("Cannot be negative")
        self.__balance = value""")

    pdf.sub_title("2. Inheritance")
    pdf.code_block("""class Animal:
    def __init__(self, name):
        self.name = name
    def speak(self):
        raise NotImplementedError

class Dog(Animal):
    def speak(self):
        return f"{self.name} says Woof!"

class Cat(Animal):
    def speak(self):
        return f"{self.name} says Meow!"

# MRO: ClassName.__mro__""")

    pdf.sub_title("3. Polymorphism")
    pdf.code_block("""animals = [Dog("Rex"), Cat("Whiskers")]
for animal in animals:
    print(animal.speak())  # Each calls own version""")

    pdf.sub_title("4. Abstraction")
    pdf.code_block("""from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self): pass

    @abstractmethod
    def perimeter(self): pass

class Circle(Shape):
    def __init__(self, r):
        self.radius = r
    def area(self):
        return 3.14 * self.radius ** 2
    def perimeter(self):
        return 2 * 3.14 * self.radius""")

    pdf.sub_title("Magic / Dunder Methods")
    pdf.code_block("""__init__    # Constructor
__str__     # print(obj)     -> human-readable
__repr__    # repr(obj)      -> developer-readable
__add__     # obj1 + obj2
__len__     # len(obj)
__eq__      # obj1 == obj2
__getitem__ # obj[key]
__iter__    # for x in obj
__enter__/__exit__  # with statement""")

    pdf.sub_title("Class Methods & Static Methods")
    pdf.code_block("""@classmethod
def get_count(cls):    # Access class, not instance
    return cls.count

@staticmethod
def utility():         # No access to class or instance
    return "utility\"""")

    # ---- 6. ADVANCED ----
    pdf.add_page()
    pdf.section_title("6. Advanced Python Concepts")

    pdf.sub_title("Decorators")
    pdf.code_block("""def timer(func):
    import time
    def wrapper(*args, **kwargs):
        start = time.time()
        result = func(*args, **kwargs)
        print(f"{func.__name__} took {time.time()-start:.4f}s")
        return result
    return wrapper

@timer
def slow_function():
    import time
    time.sleep(1)

# Decorator with arguments
def repeat(n):
    def decorator(func):
        def wrapper(*args, **kwargs):
            for _ in range(n):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator""")

    pdf.sub_title("Generators")
    pdf.code_block("""def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        yield a         # Pauses, returns value
        a, b = b, a + b

for num in fibonacci(10):
    print(num)

# Generator expression (memory efficient!)
squares = (x**2 for x in range(1000000))""")
    pdf.tip_box("Generators produce items one at a time - use for large datasets to save memory.")

    pdf.sub_title("Context Managers")
    pdf.code_block("""from contextlib import contextmanager

@contextmanager
def open_file(name, mode):
    f = open(name, mode)
    try:
        yield f
    finally:
        f.close()""")

    pdf.sub_title("GIL (Global Interpreter Lock)")
    pdf.body_text("The GIL allows only ONE thread to execute Python bytecode at a time.")
    pdf.bullet("CPU-bound tasks: use multiprocessing")
    pdf.bullet("I/O-bound tasks: use threading or asyncio")
    pdf.code_block("""# Threading (I/O-bound)
import threading
threads = [threading.Thread(target=fn, args=(x,)) for x in items]

# Multiprocessing (CPU-bound)
from multiprocessing import Pool
with Pool(4) as pool:
    results = pool.map(compute, range(100))

# Async/Await (modern I/O)
import asyncio
async def fetch(url):
    await asyncio.sleep(1)
    return data
asyncio.run(main())""")

    pdf.sub_title("Shallow vs Deep Copy")
    pdf.code_block("""import copy
original = [[1, 2], [3, 4]]
shallow = copy.copy(original)     # Same inner lists
deep = copy.deepcopy(original)    # Fully independent

original[0][0] = 99
print(shallow[0][0])  # 99 (affected!)
print(deep[0][0])     # 1  (not affected)""")

    pdf.sub_title("Type Hints (Python 3.5+)")
    pdf.code_block("""def add(a: int, b: int) -> int:
    return a + b

from typing import List, Dict, Optional
def process(items: List[str]) -> Dict[str, int]:
    return {item: len(item) for item in items}""")

    # ---- 7. EXCEPTION HANDLING ----
    pdf.add_page()
    pdf.section_title("7. Error & Exception Handling")
    pdf.code_block("""try:
    result = 10 / 0
except ZeroDivisionError as e:
    print(f"Error: {e}")
except (TypeError, ValueError) as e:
    print(f"Type/Value error: {e}")
except Exception as e:
    print(f"Unexpected: {e}")
else:
    print("No errors!")       # Only if NO exception
finally:
    print("Always runs")      # Cleanup

# Custom Exceptions
class InsufficientFundsError(Exception):
    def __init__(self, balance, amount):
        super().__init__(f"Cannot withdraw {amount}. Balance: {balance}")

raise InsufficientFundsError(100, 200)""")

    # ---- 8. FILE HANDLING ----
    pdf.section_title("8. File Handling")
    pdf.code_block("""# Reading
with open("file.txt", "r") as f:
    content = f.read()
    lines = f.readlines()

# Writing
with open("file.txt", "w") as f:  # Overwrite
    f.write("Hello\\n")
with open("file.txt", "a") as f:  # Append
    f.write("World\\n")

# JSON
import json
with open("data.json", "w") as f:
    json.dump(data, f, indent=2)
with open("data.json", "r") as f:
    loaded = json.load(f)

# CSV
import csv
with open("data.csv", "r") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(row)""")

    # ---- 9. MODULES ----
    pdf.section_title("9. Modules & Packages")
    pdf.code_block("""import os
from os.path import join, exists
from datetime import datetime as dt
from collections import defaultdict, Counter

# Package structure:
# mypackage/
#   __init__.py
#   module1.py
#   subpackage/
#     __init__.py
#     module2.py

# Virtual environments:
# python -m venv myenv
# myenv\\Scripts\\activate  (Windows)
# pip install -r requirements.txt""")

    # ---- 10. STANDARD LIBRARY ----
    pdf.add_page()
    pdf.section_title("10. Python Standard Library")

    pdf.sub_title("collections")
    pdf.code_block("""from collections import Counter, defaultdict, deque
Counter("abracadabra")  # Counter({'a':5, 'b':2, ...})
dd = defaultdict(list)  # Default value = empty list
dq = deque([1,2,3])     # Fast append/pop both ends""")

    pdf.sub_title("itertools")
    pdf.code_block("""from itertools import chain, combinations, permutations
list(combinations([1,2,3], 2))  # [(1,2),(1,3),(2,3)]
list(permutations([1,2,3], 2))  # [(1,2),(1,3),(2,1),...]""")

    pdf.sub_title("functools")
    pdf.code_block("""from functools import lru_cache

@lru_cache(maxsize=128)  # Memoization
def fib(n):
    if n < 2: return n
    return fib(n-1) + fib(n-2)""")

    pdf.sub_title("os, pathlib, datetime, re")
    pdf.code_block("""import os, re
from pathlib import Path
from datetime import datetime, timedelta

os.getcwd()
Path("data") / "file.txt"   # Cross-platform

now = datetime.now()
tomorrow = now + timedelta(days=1)

re.findall(r"\\d+", "abc123")   # ['123']
re.match(r"^\\d+$", "123")      # Match
re.search(r"\\d+", "abc123")    # Search""")

    # ---- 11. DATABASE ----
    pdf.add_page()
    pdf.section_title("11. Database & SQL")

    pdf.sub_title("SQLite (Built-in)")
    pdf.code_block("""import sqlite3
conn = sqlite3.connect("mydb.db")
cursor = conn.cursor()
cursor.execute(\"\"\"
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE
    )
\"\"\")
cursor.execute("INSERT INTO users (name, email) VALUES (?, ?)",
               ("Alice", "alice@mail.com"))
conn.commit()
conn.close()""")

    pdf.sub_title("SQL Concepts You Must Know")
    pdf.bullet("CRUD: SELECT, INSERT, UPDATE, DELETE")
    pdf.bullet("JOINs: INNER, LEFT, RIGHT, FULL OUTER")
    pdf.bullet("GROUP BY, HAVING, ORDER BY")
    pdf.bullet("Indexes and why they matter")
    pdf.bullet("Transactions: ACID properties")
    pdf.bullet("Normalization (1NF, 2NF, 3NF)")

    # ---- 12. WEB FRAMEWORKS ----
    pdf.section_title("12. Web Frameworks")

    pdf.sub_title("Flask (Lightweight)")
    pdf.code_block("""from flask import Flask, request, jsonify
app = Flask(__name__)

@app.route("/api/users", methods=["GET"])
def get_users():
    return jsonify({"users": ["Alice", "Bob"]})

@app.route("/api/users", methods=["POST"])
def create_user():
    data = request.get_json()
    return jsonify(data), 201""")

    pdf.sub_title("FastAPI (Modern, Async)")
    pdf.code_block("""from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class User(BaseModel):
    name: str
    email: str

@app.get("/users/{user_id}")
async def get_user(user_id: int):
    return {"user_id": user_id}

@app.post("/users")
async def create_user(user: User):
    return user""")

    pdf.sub_title("Flask vs Django vs FastAPI")
    pdf.table(
        ["Feature", "Flask", "Django", "FastAPI"],
        [
            ["Type", "Micro", "Full-stack", "Modern async"],
            ["ORM", "SQLAlchemy", "Built-in", "SQLAlchemy"],
            ["Speed", "Moderate", "Moderate", "Very Fast"],
            ["Async", "Limited", "Partial", "Full"],
            ["Best for", "Small APIs", "Large apps", "High-perf"],
        ]
    )

    # ---- 13. REST APIs ----
    pdf.add_page()
    pdf.section_title("13. REST APIs")

    pdf.table(
        ["Method", "Purpose", "Idempotent?"],
        [
            ["GET", "Retrieve data", "Yes"],
            ["POST", "Create resource", "No"],
            ["PUT", "Update (full)", "Yes"],
            ["PATCH", "Update (partial)", "No"],
            ["DELETE", "Delete resource", "Yes"],
        ]
    )

    pdf.sub_title("HTTP Status Codes")
    pdf.table(
        ["Code", "Meaning"],
        [
            ["200", "OK"],
            ["201", "Created"],
            ["400", "Bad Request"],
            ["401", "Unauthorized"],
            ["403", "Forbidden"],
            ["404", "Not Found"],
            ["500", "Internal Server Error"],
        ]
    )

    pdf.sub_title("Consuming APIs")
    pdf.code_block("""import requests
response = requests.get("https://api.example.com/users")
data = response.json()

response = requests.post(
    "https://api.example.com/users",
    json={"name": "Alice"},
    headers={"Authorization": "Bearer token123"}
)""")

    # ---- 14. TESTING ----
    pdf.section_title("14. Testing")
    pdf.code_block("""# unittest
import unittest

class TestCalc(unittest.TestCase):
    def test_add(self):
        self.assertEqual(add(2, 3), 5)
    def test_exception(self):
        with self.assertRaises(ZeroDivisionError):
            divide(10, 0)

# pytest (more popular)
def test_add():
    assert add(2, 3) == 5

import pytest
def test_exception():
    with pytest.raises(ValueError):
        int("abc")

# pytest fixtures
@pytest.fixture
def sample_data():
    return [1, 2, 3, 4, 5]

def test_sum(sample_data):
    assert sum(sample_data) == 15""")

    # ---- 15. GIT ----
    pdf.section_title("15. Version Control (Git)")
    pdf.code_block("""git init / git clone <url>
git add . / git commit -m "message"
git push origin main / git pull origin main
git branch feature-x / git checkout feature-x
git merge feature-x / git rebase main
git stash / git log --oneline
git revert <commit>""")

    # ---- 16. SYSTEM DESIGN ----
    pdf.add_page()
    pdf.section_title("16. System Design Basics")
    pdf.sub_title("Key Concepts")
    pdf.bullet("Caching: Redis, Memcached")
    pdf.bullet("Message Queues: RabbitMQ, Celery, Kafka")
    pdf.bullet("Load Balancing: Round-robin, least connections")
    pdf.bullet("DB Scaling: Sharding, replication, read replicas")
    pdf.bullet("Microservices vs Monolith")
    pdf.bullet("Docker: Containerization basics")
    pdf.bullet("CI/CD: GitHub Actions, Jenkins")

    pdf.sub_title("Design Patterns")
    pdf.code_block("""# Singleton
class Singleton:
    _instance = None
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

# Factory
class AnimalFactory:
    @staticmethod
    def create(animal_type):
        if animal_type == "dog": return Dog()
        elif animal_type == "cat": return Cat()

# Observer
class EventSystem:
    def __init__(self):
        self._listeners = {}
    def on(self, event, callback):
        self._listeners.setdefault(event, []).append(callback)
    def emit(self, event, *args):
        for cb in self._listeners.get(event, []):
            cb(*args)""")

    # ---- 17. Q&A ----
    pdf.add_page()
    pdf.section_title("17. Common Interview Questions & Answers")

    pdf.sub_title("Basics")
    pdf.qa_block("Q1: Difference between list and tuple?",
                 "Lists are mutable, tuples are immutable. Tuples are faster and can be dict keys.")
    pdf.qa_block("Q2: Difference between 'is' and '=='?",
                 "'==' checks value equality. 'is' checks identity (same object in memory).")
    pdf.qa_block("Q3: What are *args and **kwargs?",
                 "*args collects extra positional args into a tuple. **kwargs collects keyword args into a dict.")
    pdf.qa_block("Q4: What is None?",
                 "Python's null. Singleton of NoneType. Always check with 'is None', not '== None'.")
    pdf.qa_block("Q5: What is self?",
                 "'self' refers to the current instance. First parameter of instance methods.")

    pdf.sub_title("OOP")
    pdf.qa_block("Q6: @classmethod vs @staticmethod?",
                 "@classmethod gets class (cls) as first arg. @staticmethod gets no implicit arg.")
    pdf.qa_block("Q7: What is MRO?",
                 "Method Resolution Order - order Python searches for methods. Uses C3 linearization. Check: ClassName.__mro__")
    pdf.qa_block("Q8: What are abstract classes?",
                 "Classes that can't be instantiated (ABC + @abstractmethod). Force subclasses to implement methods.")
    pdf.qa_block("Q9: What is monkey patching?",
                 "Dynamically modifying a class or module at runtime.")

    pdf.sub_title("Advanced")
    pdf.qa_block("Q10: What is the GIL?",
                 "Global Interpreter Lock. Only 1 thread runs bytecode at a time. Use multiprocessing for CPU-bound.")
    pdf.qa_block("Q11: What are decorators?",
                 "Functions that wrap other functions to extend behavior. Use @decorator syntax.")
    pdf.qa_block("Q12: What are generators?",
                 "Functions using 'yield'. Produce values lazily (one at a time), saving memory.")
    pdf.qa_block("Q13: Shallow vs deep copy?",
                 "Shallow: new outer object, same inner refs. Deep: completely independent clone.")
    pdf.qa_block("Q14: What is a closure?",
                 "Nested function remembering enclosing scope variables after outer function returns.")
    pdf.qa_block("Q15: What is duck typing?",
                 "'If it quacks like a duck...' Python cares about methods, not type.")

    pdf.add_page()
    pdf.sub_title("Coding Questions")

    pdf.qa_block("Q16: Reverse a string?", "s[::-1]")
    pdf.code_block('s = "hello"\nprint(s[::-1])  # "olleh"')

    pdf.qa_block("Q17: Check palindrome?", "Compare string with its reverse.")
    pdf.code_block("""def is_palindrome(s):
    s = s.lower().replace(" ", "")
    return s == s[::-1]""")

    pdf.qa_block("Q18: Find duplicates in list?", "Use Counter from collections.")
    pdf.code_block("""from collections import Counter
nums = [1, 2, 2, 3, 3, 3]
dups = [k for k, v in Counter(nums).items() if v > 1]""")

    pdf.qa_block("Q19: Two Sum?", "Use a hash map for O(n) solution.")
    pdf.code_block("""def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        comp = target - num
        if comp in seen:
            return [seen[comp], i]
        seen[num] = i""")

    pdf.qa_block("Q20: FizzBuzz?", "Classic loop with modulo checks.")
    pdf.code_block("""for i in range(1, 101):
    if i % 15 == 0: print("FizzBuzz")
    elif i % 3 == 0: print("Fizz")
    elif i % 5 == 0: print("Buzz")
    else: print(i)""")

    pdf.qa_block("Q21: Merge two dictionaries?", "Use unpacking or | operator.")
    pdf.code_block("""merged = {**d1, **d2}   # Python 3.5+
merged = d1 | d2       # Python 3.9+""")

    pdf.qa_block("Q22: Sort dict by value?", "Use sorted with key lambda.")
    pdf.code_block("""d = {"b": 2, "a": 1, "c": 3}
sorted_d = dict(sorted(d.items(), key=lambda x: x[1]))""")

    pdf.sub_title("Tricky / Gotcha Questions")

    pdf.qa_block("Q23: What does 'if __name__ == \"__main__\"' do?",
                 "Checks if script is run directly (not imported). Code inside only executes when run directly.")

    pdf.qa_block("Q24: Mutable default argument gotcha?",
                 "Default mutable args are shared across calls!")
    pdf.code_block("""def func(a=[]):
    a.append(1)
    return a
print(func())  # [1]
print(func())  # [1, 1] - Gotcha!
# Fix: use None as default""")

    pdf.qa_block("Q25: 0.1 + 0.2 == 0.3?",
                 "False! Floating-point precision issue. Fix: math.isclose(0.1+0.2, 0.3)")

    pdf.qa_block("Q26: What is __slots__?",
                 "Restricts instance attributes, saves memory by not using __dict__.")

    pdf.qa_block("Q27: What is a walrus operator (:=)?",
                 "Assignment expression (Python 3.8+). Assigns and returns value inline.")
    pdf.code_block("""if (n := len(data)) > 10:
    print(f"Too long: {n}")""")

    pdf.qa_block("Q28: What is dataclass?",
                 "Decorator (3.7+) auto-generating __init__, __repr__, __eq__.")
    pdf.code_block("""from dataclasses import dataclass

@dataclass
class Point:
    x: float
    y: float
    z: float = 0.0""")

    # ---- CHECKLIST ----
    pdf.add_page()
    pdf.section_title("Quick Revision Checklist")
    checklist = [
        "Python basics (variables, operators, data types)",
        "Strings (methods, slicing, f-strings)",
        "Lists, tuples, dicts, sets (operations, comprehensions)",
        "Functions (args, kwargs, lambda, map/filter/reduce)",
        "OOP (4 pillars, magic methods, property, class/static)",
        "Decorators (write from scratch)",
        "Generators & Iterators",
        "Exception handling (try/except/else/finally, custom)",
        "File handling (text, JSON, CSV)",
        "Shallow vs Deep copy",
        "GIL, Threading, Multiprocessing, Asyncio",
        "Collections module (Counter, defaultdict, deque)",
        "Regular expressions basics",
        "SQL basics (CRUD, JOINs, indexes)",
        "REST API concepts (methods, status codes)",
        "Flask / Django / FastAPI basics",
        "Testing (unittest, pytest)",
        "Git commands",
        "Design patterns (Singleton, Factory, Observer)",
        "PEP 8, virtual environments",
    ]
    for item in checklist:
        pdf.bullet(f"[ ] {item}")

    pdf.ln(10)
    pdf.tip_box("For each topic: Explain it, Write code, Give real-world use case, Mention tradeoffs.")

    pdf.ln(10)
    pdf.set_font("Helvetica", "B", 14)
    pdf.set_text_color(30, 30, 80)
    pdf.cell(0, 10, "Good luck with your interview!", align="C")

    # ---- SAVE ----
    output_path = r"C:\Users\Admin\finances\Python_Interview_Guide.pdf"
    pdf.output(output_path)
    print(f"PDF saved to: {output_path}")
    return output_path

if __name__ == "__main__":
    build_pdf()
