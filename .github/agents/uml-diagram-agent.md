# UML Diagram & Class Structure Agent

## Purpose
This agent specializes in:
1. **Parsing Requirements from PDF** - Extracts entities, relationships, and constraints
2. **Generating UML Diagrams** - Creates class diagrams with relationships and cardinality
3. **Exporting Diagrams** - Outputs in PlantUML, SVG, PNG, and Markdown formats
4. **Suggesting Alternative Designs** - Proposes 2-3 different class structures with pros/cons analysis

## Usage

### Input Requirements
Provide a PDF document containing software requirements that should include:
- Entity descriptions and their attributes
- Business rules and relationships
- Use cases or functional requirements
- Constraints and special considerations

### Output Deliverables
1. **Primary UML Diagram** - A class diagram matching the requirements
2. **Export Files** - PlantUML text, SVG, and PNG versions
3. **Alternative Designs** - 2-3 different architectural approaches with:
   - Design pattern suggestions
   - Pros/cons analysis
   - Complexity and maintainability notes
4. **Design Documentation** - Markdown file explaining design decisions

## Workflow

```
PDF Input 
   ↓
Parse Requirements (extract entities, relationships)
   ↓
Generate Primary UML Design
   ↓
Create 2-3 Alternative Designs
   ↓
Generate Analysis & Recommendations
   ↓
Export All Formats (PlantUML, SVG, PNG, Markdown)
```

## Technical Details

### Technologies
- **PlantUML** or **Mermaid** - Text-based UML generation (git-friendly)
- **PDF Parsing** - Text extraction and pattern matching
- **Export Tools** - PlantUML CLI or Mermaid CLI for image generation

### File Structure
```
uml-output/
├── primary-design/
│   ├── diagram.puml (PlantUML source)
│   ├── diagram.svg
│   ├── diagram.png
│   └── README.md (design rationale)
├── alternative-designs/
│   ├── design-1/
│   │   ├── diagram.puml
│   │   ├── diagram.svg
│   │   └── analysis.md (pros/cons)
│   ├── design-2/
│   │   ├── diagram.puml
│   │   ├── diagram.svg
│   │   └── analysis.md
│   └── design-3/
│       ├── diagram.puml
│       ├── diagram.svg
│       └── analysis.md
└── requirements-summary.md
```

## Prompt Template for UML Generation

### Primary Design Generation
```
Given these requirements [extracted from PDF]:
- Entities: [list]
- Relationships: [list]
- Constraints: [list]

Create a UML class diagram that:
1. Represents all entities as classes with appropriate attributes
2. Shows relationships with correct cardinality
3. Includes abstract classes/interfaces where appropriate
4. Follows SOLID principles
5. Uses appropriate design patterns

Output in PlantUML format with detailed comments.
```

### Alternative Design Generation
```
For the same requirements, propose 2 alternative class structures:

Design Alternative 1:
- Architecture style: [describe]
- Key design patterns: [list]
- Pros: [list]
- Cons: [list]
- Complexity: [Low/Medium/High]

Design Alternative 2:
- Architecture style: [describe]
- Key design patterns: [list]
- Pros: [list]
- Cons: [list]
- Complexity: [Low/Medium/High]

Compare each against the primary design.
```

## Example PlantUML Output

```plantuml
@startuml ClassDiagram

abstract class Animal {
  -name: String
  -age: int
  +eat(): void
  +sleep(): void
  +makeSound(): void*
}

class Dog extends Animal {
  -breed: String
  +makeSound(): void
  +fetch(): void
}

class Cat extends Animal {
  -indoorOutdoor: boolean
  +makeSound(): void
  +scratch(): void
}

class Owner {
  -name: String
  -email: String
}

Owner "1" --> "*" Animal : owns

@enduml
```

## Java Bootcamp Integration

This agent is designed for use in the Java Bootcamp to help students:
- Visualize class structures before implementation
- Understand design patterns through UML representations
- Compare architectural approaches for the same problem
- Document their solutions professionally

## Future Enhancements

- Code generation from UML (Java skeleton)
- Reverse engineering (parse Java code → generate UML)
- Collaboration mode (multiple designers iterating)
- Design metrics and quality scoring
- Integration with IDE (VS Code extension)

## Invocation

Launch this agent with a PDF containing requirements:
```
Please analyze this PDF and generate:
1. A primary UML class diagram
2. Two alternative design approaches
3. All exports in PlantUML, SVG, and PNG formats
4. A detailed analysis document
```
