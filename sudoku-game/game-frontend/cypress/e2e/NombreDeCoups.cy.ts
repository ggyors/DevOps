describe('template spec', () => {
  it('successfully loads', () => {
    cy.visit('http://localhost:8081') // change URL to match your dev URL
    cy.get('#mat-input-0').type('test')
    cy.get('.RandomGameButton').click()
    //check the path of the URL
    cy.url().should('include', '/game')
    cy.viewport(1920, 1080)
    cy.get('#mat-select-4 > .mat-select-trigger').click()
    cy.get('#mat-option-8').click()
    cy.get('#mat-select-8 > .mat-select-trigger').click()
    cy.get('#mat-option-22').click()
    cy.get('#mat-select-14 > .mat-select-trigger').click()
    cy.get('#mat-option-32').click()
    // Vérifie que le nombre de moves est 3 au début
    cy.get('.card-body > :nth-child(3)')
        .invoke('text')
        .then((text) => {
          const match = text.match(/\d+/);
          if (match) {
            const moves = parseInt(match[0], 10);
            //expect the number of moves to be equal to 3
            expect(moves).to.be.eq(3);

          } else {
            throw new Error("Aucun nombre trouvé dans le texte: " + text);
          }
        }
    );

    cy.get('#mat-select-value-19 > .mat-select-placeholder').click()
    cy.get('#mat-option-46').click()
    cy.get('#mat-select-26 > .mat-select-trigger').click()
    cy.get('#mat-option-55').click()
    cy.get('#mat-select-30 > .mat-select-trigger').click()
    cy.get('#mat-option-70').click()
    cy.get('#mat-select-34 > .mat-select-trigger').click()
    cy.get('#mat-option-82').click()
    cy.get('#mat-select-36 > .mat-select-trigger').click()
    cy.get('#mat-option-95').click()
    cy.get('#mat-select-46 > .mat-select-trigger').click()
    cy.get('#mat-option-109').click()
    cy.get('#mat-select-54 > .mat-select-trigger').click()
    cy.get('#mat-option-117').click()
    cy.get('#mat-select-58 > .mat-select-trigger').click()
    cy.get('#mat-option-133').click()
    cy.get('#mat-select-64 > .mat-select-trigger').click()
    cy.get('#mat-option-142').click()
    cy.get('#mat-select-68 > .mat-select-trigger').click()
    cy.get('#mat-option-151').click()
    cy.get('#mat-select-72 > .mat-select-trigger').click()
    cy.get('#mat-option-165').click()
    cy.get('#mat-select-76 > .mat-select-trigger').click()
    cy.get('#mat-option-172').click()
    cy.get('#mat-select-78 > .mat-select-trigger').click()
    cy.get('#mat-option-185').click()
    cy.get('#mat-select-84 > .mat-select-trigger').click()
    cy.get('#mat-option-195').click()
    cy.get('#mat-select-86 > .mat-select-trigger').click()
    cy.get('#mat-option-209').click()
    cy.get('#mat-select-88 > .mat-select-trigger').click()
    cy.get('#mat-option-220').click()
    cy.get('#mat-select-90 > .mat-select-trigger').click()
    cy.get('#mat-option-222').click()
    cy.get('#mat-select-92 > .mat-select-trigger').click()
    cy.get('#mat-option-239').click()
    cy.get('#mat-select-94 > .mat-select-trigger').click()
    cy.get('#mat-option-248').click()
    cy.get('#mat-select-100 > .mat-select-trigger').click()
    cy.get('#mat-option-255').click()
    cy.get('#mat-select-106 > .mat-select-trigger').click()
    cy.get('#mat-option-270').click()
    cy.get('#mat-select-108 > .mat-select-trigger').click()
    cy.get('#mat-option-278').click()
    cy.get('#mat-select-110 > .mat-select-trigger').click()
    cy.get('#mat-option-290').click()
    cy.get('#mat-select-112 > .mat-select-trigger').click()
    cy.get('#mat-option-297').click()
    cy.get('#mat-select-114 > .mat-select-trigger').click()
    cy.get('#mat-option-306').click()
    cy.get('#mat-select-116 > .mat-select-trigger').click()
    cy.get('#mat-option-323').click()
    cy.get('#mat-select-118 > .mat-select-trigger').click()
    cy.get('#mat-option-328').click()
    cy.get('#mat-select-120 > .mat-select-trigger').click()
    cy.get('#mat-option-344').click()
    cy.get('#mat-select-122 > .mat-select-trigger').click()
    cy.get('#mat-option-352').click()
    cy.get('#mat-select-124 > .mat-select-trigger').click()
    cy.get('#mat-option-359').click()
    cy.get('#mat-select-126 > .mat-select-trigger').click()
    cy.get('#mat-option-371').click()
    cy.get('#mat-select-128 > .mat-select-trigger').click()
    cy.get('#mat-option-384').click()
    cy.get('#mat-select-130 > .mat-select-trigger').click()
    cy.get('#mat-option-389').click()
    cy.get('#mat-select-132 > .mat-select-trigger').click()
    cy.get('#mat-option-403').click()
    cy.get('#mat-select-134 > .mat-select-trigger').click()
    cy.get('#mat-option-411').click()
    cy.get('#mat-select-138 > .mat-select-trigger').click()
    cy.get('#mat-option-423').click()
    cy.get('#mat-select-140 > .mat-select-trigger').click()
    cy.get('#mat-option-431').click()
    cy.get('#mat-select-142 > .mat-select-trigger').click()
    cy.get('#mat-option-439').click()
    cy.get('#mat-select-144 > .mat-select-trigger').click()
    cy.get('#mat-option-448').click()
    cy.get('#mat-select-148 > .mat-select-trigger').click()
    cy.get('#mat-option-463').click()
    cy.get('#mat-select-150 > .mat-select-trigger').click()
    cy.get('#mat-option-470').click()
    cy.get('#mat-select-156 > .mat-select-trigger').click()
    cy.get('#mat-option-481').click()
    cy.get('#mat-select-158 > .mat-select-trigger').click()
    cy.get('#mat-option-498').click()
    cy.get('#mat-select-160 > .mat-select-trigger').click()
    cy.get('#mat-option-500').click()
    cy.get('#mat-select-162 > .mat-select-trigger').click()
    cy.get('#mat-option-517').click()
    cy.get('.card-body > :nth-child(3)')
        .invoke('text')
        .then((text) => {
              const match = text.match(/\d+/);
              if (match) {
                const moves = parseInt(match[0], 10);
                //expect the number of moves to be equal to 3
                expect(moves).to.be.eq(48);

              } else {
                throw new Error("Aucun nombre trouvé dans le texte: " + text);
              }
            }
        );
    cy.get('.modal-footer > .btn').click()
    // Vérifie que le nombre de moves est 48 à la fin


  })
})