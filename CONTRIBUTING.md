# Contributing to Alertrix

Thank you for contributing to Alertrix! This guide helps you get started.

## Code of Conduct

- Be respectful and inclusive
- Welcome diverse perspectives
- Focus on constructive feedback
- Report inappropriate behavior

## Getting Started

1. Fork repository
2. Clone: `git clone https://github.com/YOUR_USERNAME/alertrix.git`
3. Create branch: `git checkout -b feature/my-feature`
4. Read [DEVELOPMENT.md](./DEVELOPMENT.md)

## Making Changes

### Before Coding

- Check existing issues (avoid duplicates)
- Discuss large changes first
- Read project structure in README.md

### Code Style

**Python**
- Follow PEP 8
- Use type hints
- Format with Black: `black .`
- Lint with Flake8: `flake8 .`

**JavaScript**
- Use ES6+ syntax
- Meaningful variable names
- Add comments for complex logic
- Keep functions small

### Commit Messages

Use clear, descriptive messages:
- `Add crisis severity levels`
- `Fix map marker clustering issue`
- `Update documentation for deployment`

## Testing

\`\`\`bash
# Run tests
pytest

# With coverage
pytest --cov

# Development server
flask run
\`\`\```

## Submitting Changes

1. Push to your fork
2. Open Pull Request on `main` branch
3. Fill PR template
4. Respond to feedback
5. Ensure CI passes

## PR Template

\`\`\`markdown
## Description
What does this PR do?

## Related Issues
Fixes #(number)

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation

## Testing
How to test these changes?

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-reviewed code
- [ ] Added tests
- [ ] Updated documentation
- [ ] No new warnings
\`\`\`

## Reporting Bugs

Include:
- Clear title
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots/logs
- System info (OS, Python version)

## Suggesting Features

Include:
- Clear title and description
- Motivation and use cases
- Implementation approach
- Alternatives considered

## Questions?

- Check existing discussions
- Ask in GitHub issues
- Review documentation

## License

By contributing, you agree your code is under MIT License.

**Thank you for contributing!** 🎉
