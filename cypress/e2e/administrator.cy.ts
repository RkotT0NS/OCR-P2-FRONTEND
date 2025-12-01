describe("User with admin role (administrator)", () => {
  it("can login", () => {
    cy.visit("/");
    cy.get("body").find("a").contains("login").click();
    cy.location("pathname").should("equal", "/login");
    cy.get('[formcontrolname="login"]').type("taster");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/dashboard");
  });
  it("can't edit other administrator", () => {
    cy.visit("/");
    cy.get("body").find("a").contains("login").click();
    cy.location("pathname").should("equal", "/login");
    cy.get('[formcontrolname="login"]').type("taster");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/dashboard");
    cy.get(".card-body ul").find("a").contains("Goat").click();
    cy.location("pathname").should(
      "equal",
      "/dashboard/edit/065aaa8f-c54e-11f0-985e-f23901e53772",
    );
    const paragraph = cy.get("app-user-edit").find("div>p");
    paragraph.contains("User edition is unavailable");
    paragraph.find("a").contains("user information").click();
    cy.location("pathname").should(
      "equal",
      "/dashboard/user/065aaa8f-c54e-11f0-985e-f23901e53772",
    );
  });
});
