import asyncio, os
from reflexion import ReflexionAgent, Reflection
os.environ['OPENAI_API_KEY'] = os.environ.get('OMNIROUTE_API_KEY', '')

async def main():
    agent = ReflexionAgent()
    # 最小テスト: タスク実行と自己反省
    result = await agent.solve("Calculate 2+2", max_trials=2)
    print("Task result:", result)
    print("Reflections:", agent.memory.reflections if hasattr(agent, 'memory') else 'N/A')

if __name__ == "__main__":
    asyncio.run(main())
