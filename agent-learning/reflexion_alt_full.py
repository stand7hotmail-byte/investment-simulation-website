import os
os.environ['OPENAI_API_KEY'] = os.environ.get('OMNIROUTE_API_KEY','')
os.environ['OPENAI_BASE_URL'] = 'http://localhost:20128/v1'

from reflexion import ReflexionAgent, Reflection, Task
from reflexion.types import EvaluationResult, EvaluationStatus

# 最小の solve/evaluate (数値計算の例)
def solve_fn(task, reflections=None) -> str:
    return f"answer: {task.question} -> 4"

def evaluate_fn(task, answer) -> EvaluationResult:
    return EvaluationResult(status=EvaluationStatus.SUCCESS if "4" in str(answer) else EvaluationStatus.FAILURE, score=1.0, feedback="")

agent = ReflexionAgent(solve_fn=solve_fn, evaluate_fn=evaluate_fn)
result = agent.run(Task(question="2+2", task_id="t1"))
print("Result:", result)
print("Reflections:", agent.memory.reflections if hasattr(agent, 'memory') else [])
