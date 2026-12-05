FROM python:3.12

RUN pip install flask pymongo

COPY main.py /main.py

COPY templates /templates

COPY static /static

CMD ["python", "/main.py"]