import json
import re

from .db import redis_client


def analyze_problem(text: str) -> dict[str, str]:
    normalized = text.strip()
    lowered = normalized.lower()
    if re.search(r"лид|мессендж|whatsapp|telegram|воронк", lowered):
        return {
            "solution": "ИИ-квалификация и маршрутизация лидов из мессенджеров в CRM",
            "effect": "−15–25% потерянных обращений",
            "pilot": "14 дней · 2 канала · KPI: первый ответ и конверсия в заявку",
        }
    if re.search(r"поддерж|чат|обращен|клиент", lowered):
        return {
            "solution": "ИИ-ассистент L1 с RAG по регламентам и FAQ",
            "effect": "−22–28% нагрузки на поддержку",
            "pilot": "14 дней · 200 диалогов · KPI: автоответы без эскалации",
        }
    if re.search(r"склад|запас|логист|отгруз", lowered):
        return {
            "solution": "Прогноз спроса и ИИ-подсказки по пополнению запасов",
            "effect": "−12–18% излишков",
            "pilot": "21 день · 3 категории · KPI: точность прогноза ≥ 85%",
        }
    if re.search(r"договор|юрист|согласован|документ", lowered):
        return {
            "solution": "Извлечение полей и маршрутизация договоров",
            "effect": "−30–40% времени на типовые проверки",
            "pilot": "14 дней · 150 документов · KPI: доля авторазбора без ошибок",
        }
    return {
        "solution": "Пилотный сценарий автоматизации с ИИ под ваш процесс",
        "effect": "Оценка эффекта после уточнения данных",
        "pilot": "14 дней · согласованный KPI · масштабирование по результатам",
    }


async def analyze_with_cache(problem: str) -> dict[str, str]:
    key = f"diagnostic:{problem.strip().lower()}"
    cached = await redis_client.get(key)
    if cached:
        return json.loads(cached)
    result = analyze_problem(problem)
    await redis_client.set(key, json.dumps(result, ensure_ascii=False), ex=3600)
    return result
