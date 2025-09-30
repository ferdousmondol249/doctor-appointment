from datetime import datetime, date, timedelta
from fastapi import HTTPException
from bson import ObjectId
from DbConfig.db import myappointment_collection, patient_collection, doctor_collection, feedback_collection


def _object_id_from_datetime(dt: datetime) -> ObjectId:
    # Construct an ObjectId whose timestamp equals dt
    ts = int(dt.timestamp())
    hex_ts = format(ts, 'x').zfill(8)
    return ObjectId(hex_ts + '0000000000000000')


async def adminOverview():
    try:
        today = date.today()
        today_str = today.strftime('%Y-%m-%d')

        # Upcoming = appointments today or later with status pending
        upcoming = await myappointment_collection.count_documents({
            'date': { '$gte': today_str },
            'status': 'pending'
        })

        # Completed = all completed appointments
        completed = await myappointment_collection.count_documents({ 'status': 'completed' })

        # Pending total (regardless of date)
        pending_total = await myappointment_collection.count_documents({ 'status': 'pending' })

        # New patients this month using ObjectId timestamp window
        first_day = datetime(today.year, today.month, 1)
        if today.month == 12:
            next_month_first = datetime(today.year + 1, 1, 1)
        else:
            next_month_first = datetime(today.year, today.month + 1, 1)
        oid_start = _object_id_from_datetime(first_day)
        oid_end = _object_id_from_datetime(next_month_first)
        new_patients_this_month = await patient_collection.count_documents({
            '_id': { '$gte': oid_start, '$lt': oid_end }
        })

        # Old patients previous year (any patient created in previous calendar year)
        prev_year_start = datetime(today.year - 1, 1, 1)
        prev_year_end = datetime(today.year, 1, 1)
        oid_prev_start = _object_id_from_datetime(prev_year_start)
        oid_prev_end = _object_id_from_datetime(prev_year_end)
        old_patients_prev_year = await patient_collection.count_documents({
            '_id': { '$gte': oid_prev_start, '$lt': oid_prev_end }
        })

        return {
            'status_code': 200,
            'message': 'Overview fetched',
            'data': {
                'upcomingAppointments': upcoming,
                'completedAppointments': completed,
                'pendingAppointments': pending_total,
                'newPatientsThisMonth': new_patients_this_month,
                'oldPatientsPreviousYear': old_patients_prev_year
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Failed to compute overview: {e}')


async def appointmentsByMonth(last_n_months: int = 12):
    try:
        # Build last N months buckets
        today = date.today()
        buckets = []
        year = today.year
        month = today.month
        for _ in range(last_n_months):
            buckets.append((year, month))
            month -= 1
            if month == 0:
                month = 12
                year -= 1
        buckets.reverse()

        results = []
        for y, m in buckets:
            start_dt = datetime(y, m, 1)
            if m == 12:
                end_dt = datetime(y + 1, 1, 1)
            else:
                end_dt = datetime(y, m + 1, 1)
            oid_start = _object_id_from_datetime(start_dt)
            oid_end = _object_id_from_datetime(end_dt)
            count = await myappointment_collection.count_documents({
                '_id': { '$gte': oid_start, '$lt': oid_end }
            })
            results.append({ 'year': y, 'month': m, 'count': count })

        return { 'status_code': 200, 'message': 'Monthly appointment counts', 'data': results }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Failed to compute monthly counts: {e}')


async def feedbackSentimentSummary(days: int = 30):
    try:
        # Very simple heuristic sentiment
        positive_words = {'good', 'great', 'excellent', 'amazing', 'helpful', 'kind', 'best', 'positive'}
        negative_words = {'bad', 'poor', 'rude', 'worst', 'negative', 'late', 'terrible'}

        since = datetime.utcnow() - timedelta(days=days)
        cursor = feedback_collection.find({ 'createAt': { '$gte': since } })
        items = await cursor.to_list(length=None)

        pos = 0
        neg = 0
        for it in items:
            msg = (it.get('message') or '').lower()
            if any(w in msg for w in positive_words) and not any(w in msg for w in negative_words):
                pos += 1
            elif any(w in msg for w in negative_words) and not any(w in msg for w in positive_words):
                neg += 1
            else:
                # neutral ignored for now
                pass

        return { 'status_code': 200, 'message': 'Feedback sentiment summary', 'data': { 'positive': pos, 'negative': neg } }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Failed to compute feedback sentiment: {e}')


async def appointmentsBySpeciality():
    try:
        # Map doctor id -> speciality
        spec_map = {}
        async for d in doctor_collection.find({}, {"_id": 1, "speciality": 1}):
            spec_map[str(d["_id"])] = d.get("speciality", "Unknown")

        counts = {}
        cursor = myappointment_collection.find({}, {"doctor_id": 1})
        async for ap in cursor:
            did = ap.get("doctor_id")
            spec = spec_map.get(did, "Unknown")
            counts[spec] = counts.get(spec, 0) + 1

        data = [{"speciality": k, "count": v} for k, v in counts.items()]
        data.sort(key=lambda x: x["count"], reverse=True)
        return {"status_code": 200, "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to compute appointments by speciality: {e}")


def _day_bounds(d: date):
    start = datetime(d.year, d.month, d.day)
    end = start + datetime.resolution
    # Use ObjectId bounds over the day
    return _object_id_from_datetime(start), _object_id_from_datetime(datetime(d.year, d.month, d.day) + timedelta(days=1))


async def patientsLast7Days():
    try:
        today = date.today()
        result = []
        for i in range(6, -1, -1):
            d = today - timedelta(days=i)
            start_oid, end_oid = _object_id_from_datetime(datetime(d.year, d.month, d.day)), _object_id_from_datetime(datetime(d.year, d.month, d.day) + timedelta(days=1))
            cnt = await patient_collection.count_documents({'_id': { '$gte': start_oid, '$lt': end_oid }})
            result.append({"date": d.strftime('%Y-%m-%d'), "count": cnt})
        return {"status_code": 200, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to compute patients last 7 days: {e}")


async def appointmentStatusSummary():
    try:
        data = {
            'pending': await myappointment_collection.count_documents({'status': 'pending'}),
            'completed': await myappointment_collection.count_documents({'status': 'completed'}),
            'cancelled': await myappointment_collection.count_documents({'status': 'cancelled'}),
        }
        return {"status_code": 200, "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to compute appointment status summary: {e}")


async def doctorsBySpeciality():
    try:
        counts = {}
        async for d in doctor_collection.find({}, {"speciality": 1}):
            spec = d.get("speciality", "Unknown")
            counts[spec] = counts.get(spec, 0) + 1
        data = [{"speciality": k, "count": v} for k, v in counts.items()]
        data.sort(key=lambda x: x["count"], reverse=True)
        return {"status_code": 200, "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to compute doctors by speciality: {e}")


async def patientsBySpeciality():
    try:
        # Unique patient emails per speciality, based on appointment history
        spec_map = {}
        async for d in doctor_collection.find({}, {"_id": 1, "speciality": 1}):
            spec_map[str(d["_id"])] = d.get("speciality", "Unknown")

        buckets = {}
        cursor = myappointment_collection.find({}, {"doctor_id": 1, "user_email": 1})
        async for ap in cursor:
            did = ap.get("doctor_id")
            email = ap.get("user_email")
            spec = spec_map.get(did, "Unknown")
            if spec not in buckets:
                buckets[spec] = set()
            if email:
                buckets[spec].add(email)

        data = [{"speciality": k, "count": len(v)} for k, v in buckets.items()]
        data.sort(key=lambda x: x["count"], reverse=True)
        return {"status_code": 200, "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to compute patients by speciality: {e}")
