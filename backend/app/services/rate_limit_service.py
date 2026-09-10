from datetime import datetime, timedelta


MAX_REQUESTS = 5
WINDOW_SECONDS = 60


request_history: dict[int, list[datetime]] = {}


def check_rate_limit(user_id: int) -> bool:
    now = datetime.now()

    if user_id not in request_history:
        request_history[user_id] = []

    valid_requests = [
        timestamp
        for timestamp in request_history[user_id]
        if now - timestamp < timedelta(seconds=WINDOW_SECONDS)
    ]

    request_history[user_id] = valid_requests

    if len(valid_requests) >= MAX_REQUESTS:
        return False

    request_history[user_id].append(now)

    return True