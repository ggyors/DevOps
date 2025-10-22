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
    cy.get('#mat-select-value-19 > .mat-select-placeholder').click()
    cy.get('#mat-option-46').click()
    cy.get('[ioredo=""]')
        .should('be.disabled') // Vérifie que le bouton a l'attribut disabled
        .click({ force: true }) // Force un clic pour confirmer que cela n'a aucun effet
        .should('not.have.class', 'clicked-class'); // Vérifie qu'aucune classe ou état n'a changé
    cy.get('[ioundo=""]').click()
    cy.get('[ioundo=""]').click()
    cy.get('[ioundo=""]').click()
    cy.get('[ioundo=""]').click()
    cy.get('[ioundo=""]')
        .should('be.disabled') // Vérifie que le bouton a l'attribut disabled
        .click({ force: true }) // Force un clic pour confirmer que cela n'a aucun effet
        .should('not.have.class', 'clicked-class'); // Vérifie qu'aucune classe ou état n'a changé
  })
})