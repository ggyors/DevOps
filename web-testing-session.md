There exists various Web testing frameworks, in particular:
- Jasmine (test lib) + Karma (test runner), eg for Angular 
- Jest (by Facebook)
- Stryker for mutation testing

with multiple extensions (eg `jest-mock-extended`).

You will practice both classical unit testing using web testing framework in a first part.
Later you will work on testing Angular apps through component and E2E testing.


# Part 1: Web testing

The projet of this practical session is located in the folder `tp1-frontend-testing`.

**You have to test the file `DataService.ts`:** test each method of this class to have a code coverage of 100%.
The test file is already created. Test files usually follow this naming convension: `DataService.test.ts` or `DataService.spec.ts`

Testing this class implies the use of the following concepts.


We will use Jest as the testing framework: https://github.com/facebook/jest
Note that Angular uses different yet very similar frameworks.


1. `describe`
In a test file, tests are usually contained into a `describe` block.

```ts
describe("using a data service", () => {
  // Your tests go here
});
```

You can create inner `describe` blocks.
Put your variables into such blocks.

What is the design pattern used as parameters of `describe` and why?


2. `beforeEach`

Similarly to JUnit, you have `beforeEach` and `afterEach` methods (to put into a `describe` block)

```ts
beforeEach(() => {
// Fixture here
});
```


3. Basic test oracles

```ts
test("default value of 'value' is ok", () => {
    expect(ymvalue).toStrictEqual(9192);
});
```

The method `expect` takes as argument the object to test.
Then you specify an assertion. There exists numerous assertions.

There exists dedicated assertions for arrays, such as `toHaveLength`.

**Note that the test name should form a sentence with the text of the describe parent blocks (to ease the reading of test results).**


4. mock

With Jest, I use an extension to ease the definition and use of mocks: `jest-mock-extended` (already installed)

To define a variable in your `describe` that is a mock:

```ts
let dataProvider: DataProvider & Mock<DataProvider>;
```

Then in the `beforeEach`:

```ts
dataProvider = mock();
```

Another way is to define a factory that returns the desired mock:
```ts
let factoryMockDataProvider = (): jest.Mocked<DataProvider> => ({
      data1: jest.fn(),
      yolo: jest.fn(),
});
```

To define the mocked behavior of a given method of this mock:

```ts
dataProvider.data1 = jest.fn()
    .mockReturnValueOnce(2)
    .mockReturnValueOnce(5);
```

In this code, the method `data1` received a fake method (`fn()` creates a mocked method) which returned values will be, successively, 2 and 5.
You can also write : `dataProvider.data1 = jest.fn(() => 2);` when the same value must be always returned.

To test that your test called a mocked method (for the `yolo` call for example) use `toHaveBeenCalledTimes` and related assertions like this:

```ts
expect(mymock.mockedMethod).toHaveBeenCalledTimes(2);
expect(mymock.mockedMethod).toHaveBeenNthCalledWith(1, calledArguments);
//...
```


5. Promise

Testing promises is difficult as it implies asynchronous behaviors.
The method `firstFoo` returns a promise. In this case we just want to get its results.
You can achieve that using `async` and `await`:

https://jestjs.io/docs/asynchronous



6. Marble testing: testing asynchronous data streams

A more complex scenario is when you have to test an observable value that receives values asynchronously (with RxJS, THE lib for using observables).
A solution is to use **marble testing**.

Marbles are graphical/textual representations of streams in time.
For example:
https://rxmarbles.com/#concat

In this `concat` example, two streams of data are concatenated.
The marbles depict graphically the behavior.
In a textual format, it would like:
```
-a---b--------c-|
-d-e-|

-a---b--------c-d-e-|
```

Marble tests use such textual representations to describe how your streams must behave.


You first have to create a `TestScheduler` like this (in a dedicated inner `describe`, boring boiler-plate code):

```ts
describe("with scheduler", () => {
  let testScheduler: TestScheduler;

  beforeEach(() => {
      testScheduler = new TestScheduler((actual, expected) => {
          expect(actual).toStrictEqual(expected);
      });
  });

  afterEach(() => {
      testScheduler.flush();
  });
```

You will use this `TestScheduler` to write marble tests like this:

```ts
test("add foos ok", () => {
    // define here foo1 (42), foo2 (not 42), foo3 (42)

    testScheduler.run(helpers => {
        const {cold, expectObservable} = helpers;
        cold("-a-b-c", {"a": foo1, "b": foo2, "c": foo3}).subscribe(v => dataService.addFoo(v));

        expectObservable(dataService.fooPublisher)
            .toBe("-a---c", {"a": foo1, 'c': foo3});
    });

    // todo test yolo calls
});
```

See: https://rxjs-course.dev/course/testing/getting-started-with-marble-tests/ for more details.


7. Parameterized tests

Quite simple:

```ts
test.each([your different values to tests])("is %s a palindrome", (the parameters) => {
    //...
});
```

Do not forget the `%` as it customizes the name of the test using the provided string. Otherwise a falsy test may pass because of test name conflicts.



8. Mutation testing

The project has Stryker configured, a mutation testing tool for TS/JS.
Run the corresponding npm script `npm run mutation` to analyze your code and tests.
Based on the results add more tests to kill the resisting mutants.
The configuration file `stryker.conf.json` defines the mutation operators applied during the code analyses. You can remove some from `excludedMutations`.


# Part 2: Angular testing (REST, component, E2E testing)


This session uses the other project located in ` tp2-frontend-testing`. This is an Angular projet.

There are different aspects to test in such an app:
- Testing services that rely on REST queries
- Testing methods that use REST routes
- System testing (End-to-End testing -- E2E)


## Configuring test frameworks and run tests


Use the test launcher of WebStorm to launch tests.
Using a command line, you can run:
```
ng test
```

You can add parameters to this command (or edit the karma.conf.js file):
```
ng test --browsers ChromeHeadless
```

In all the newt sections, be careful to configure the dependency injection in the test file.
For each test file you have to configure the dependencies in:

```ts
TestBed.configureTestingModule(...)
```

Look at the file `app.module.ts` to see the expected format of a module.
For the test file `data-service.spec.ts` for example, you have to specify the module like this.

```ts
TestBed.configureTestingModule({
  imports: [
    HttpClientTestingModule
  ]
});
```

`HttpClientTestingModule` is used to perform REST queries (fake queries with mocked back-end in fact).
This will provide an implementation for `HttpClient`.



## Testing REST routes

Go to the test file `data-service.spec.ts` to complete.


Testing `getAllFoos()` requires to mock the REST queries to run the test without any backend. 
See: https://angular.io/guide/http#setup-for-testing

The method `getAllFoos()` returns a `Promise<Array<Foo>>` and you have to test this array.
To test a promise, you have to run the fake query before and grab the content of the promise after, like this:

```ts
it('allFoos works', async () => {
    // Put the promise into a variable
    const promise: Promise<Array<Foo>> = service.getAllFoos();


    // Answer to the fake query with fake data
    const testData: Array<Foo> = ...

    // Build the fake REST query (expectOne, toEqual('GET'), flush(testData))
    const req = ...
    // end of the query mocking


    // Once the REST query executed, await the results. So your test must be async
    const foos: Array<Foo> = await promise;

    expect(...
}
```

## System testing (E2E testing)

Using Cypress: https://www.cypress.io/

I already installed Cypress in the Angular app tp2. 
To install it to a new Angular app: `ng add @cypress/schematic`

Then the command `ng e2e` will run the 2E2 Cypress tests, after having selecting the browser of your choice.

I already coding one E2E test as an example.
You have to complete the test suite to test exhaustively the app.
Those tests may have the same goal than some of your Angular component tests (eg checking the HTML).

Some details about the code layout in the `cypress` folder:
- `e2e` contains your E2E test files;
- `fixtures` contains fake data you will use in the tests (here a JSON that contains an array of `Foo` objects);
- `mocks` contains code to mock the backend;
- `support/commands` contains the helper methods used to get search for content in the HTML.


Some tutorials:
https://docs.cypress.io/guides/end-to-end-testing/writing-your-first-end-to-end-test
https://docs.cypress.io/guides/component-testing/quickstart-angular


If you have this error: 
`Module Not Found : Error: Can't resolve mocha in 'path'`
remove the `imports` related to mocha.
See: https://github.com/cypress-io/cypress/issues/9376


Another error you can have:
https://stackoverflow.com/questions/69927966/argument-type-string-is-not-assignable-to-parameter-type-keyof-chainable-in-c


For running Cypress E2E tests in the CI in a headless mode:
https://docs.cypress.io/guides/continuous-integration/introduction#Solutions




