# Testing Guide - Alertrix

## Testing Framework

Alertrix uses pytest for unit and integration testing.

## Setup

\`\`\`bash
pip install -r scripts/requirements-dev.txt
\`\`\`

## Running Tests

### All Tests
\`\`\`bash
pytest
\`\`\`

### Specific Test File
\`\`\`bash
pytest tests/test_reports.py
\`\`\`

### Specific Test Function
\`\`\`bash
pytest tests/test_reports.py::test_create_report
\`\`\`

### With Coverage
\`\`\`bash
pytest --cov=. --cov-report=html
\`\`\`

### Verbose Output
\`\`\`bash
pytest -v
\`\`\`

## Test Structure

\`\`\`
tests/
├── conftest.py           # Shared fixtures
├── test_reports.py       # Report API tests
├── test_votes.py         # Vote system tests
├── test_search.py        # Search functionality tests
├── test_nlp.py           # NLP classifier tests
└── test_websocket.py     # WebSocket tests
\`\`\`

## Writing Tests

### Example Test
\`\`\`python
import pytest
from app import app, db
from models import Report, Category

@pytest.fixture
def client():
    app.config['TESTING'] = True
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
            yield client
            db.session.remove()
            db.drop_all()

def test_create_report(client):
    response = client.post('/api/reports', json={
        'title': 'Test Report',
        'description': 'This is a test',
        'latitude': 40.7128,
        'longitude': -74.0060,
        'category_id': 1
    })
    assert response.status_code == 201
    assert 'id' in response.json
\`\`\`

## Fixtures

\`\`\`python
# tests/conftest.py
import pytest
from app import app, db
from models import Category

@pytest.fixture
def client():
    app.config['TESTING'] = True
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
            yield client
            db.session.remove()
            db.drop_all()

@pytest.fixture
def categories():
    categories = [
        Category(name='fire', description='Fire', color='#FF0000'),
        Category(name='flood', description='Flood', color='#0000FF'),
    ]
    db.session.add_all(categories)
    db.session.commit()
    return categories
\`\`\`

## CI/CD Integration

### GitHub Actions

\`\`\`yaml
# .github/workflows/tests.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-python@v2
        with:
          python-version: '3.11'
      
      - name: Install dependencies
        run: |
          pip install -r requirements.txt
          pip install -r scripts/requirements-dev.txt
      
      - name: Run tests
        run: pytest --cov
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost/test_db
\`\`\`

## Best Practices

1. **Test Isolation**: Each test should be independent
2. **Meaningful Names**: Use descriptive test names
3. **Arrange-Act-Assert**: Follow AAA pattern
4. **Mock External Services**: Use mocks for external APIs
5. **Test Edge Cases**: Include boundary conditions
6. **Keep Tests Fast**: Avoid slow operations

## Debugging Tests

### Print Debugging
\`\`\`python
def test_example():
    result = some_function()
    print(f"Result: {result}")  # Will print if test fails
    assert result == expected
\`\`\`

### Use pdb
\`\`\`python
def test_example():
    result = some_function()
    import pdb; pdb.set_trace()  # Debugger stops here
    assert result == expected
\`\`\`

### Run with print statements
\`\`\`bash
pytest -s  # Show print statements
\`\`\`

## Performance Testing

\`\`\`bash
pytest --durations=10  # Show 10 slowest tests
\`\`\`

## Coverage Goals

- Aim for 80%+ code coverage
- 100% coverage for critical paths
- Exclude migrations and config files

\`\`\`bash
pytest --cov --cov-report=term-missing
\`\`\`
\`\`\`
